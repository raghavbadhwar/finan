import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { FOAHK_2027_JUDGES, KNOWLEDGE_PRECEDENTS } from './src/data/foahk2027.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '5mb' }));

function getApiKey(): string {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || key === 'MY_GEMINI_API_KEY') {
    throw new Error(
      'GEMINI_API_KEY is not configured. Add a valid key in Settings > Secrets to run live AI models.',
    );
  }
  return key;
}

let cachedAi: GoogleGenAI | null = null;
let cachedDecisionsAi: GoogleGenAI | null = null;
let cachedTtsAi: GoogleGenAI | null = null;
let cachedKeyUsed: string | null = null;

function getClients() {
  const apiKey = getApiKey();
  if (cachedAi && cachedDecisionsAi && cachedTtsAi && cachedKeyUsed === apiKey) {
    return { ai: cachedAi, decisionsAi: cachedDecisionsAi, ttsAi: cachedTtsAi };
  }
  const commonHeaders = { 'User-Agent': 'aistudio-build' };
  cachedAi = new GoogleGenAI({
    apiKey,
    httpOptions: { headers: commonHeaders },
  });
  cachedDecisionsAi = new GoogleGenAI({
    apiKey,
    apiVersion: 'v1beta',
    httpOptions: { headers: commonHeaders },
  });
  cachedTtsAi = new GoogleGenAI({
    apiKey,
    apiVersion: 'v1beta',
    httpOptions: { headers: commonHeaders },
  });
  cachedKeyUsed = apiKey;
  return { ai: cachedAi, decisionsAi: cachedDecisionsAi, ttsAi: cachedTtsAi };
}

function mapThinkingLevel(level?: string): ThinkingLevel {
  switch ((level || 'HIGH').toUpperCase()) {
    case 'XHIGH':
      return ThinkingLevel.XHIGH;
    case 'MEDIUM':
      return ThinkingLevel.MEDIUM;
    case 'LOW':
      return ThinkingLevel.LOW;
    default:
      return ThinkingLevel.HIGH;
  }
}

function formatApiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('GEMINI_API_KEY is not configured')) {
    return { status: 503, message: raw };
  }
  if (raw.includes('PERMISSION_DENIED') || raw.includes('API_KEY_INVALID') || raw.includes('403')) {
    return {
      status: 403,
      message: 'Gemini API authentication failed. Verify your API key in Settings > Secrets.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message: 'Gemini API rate limit or quota reached. Retry shortly or check your billing tier in Settings > Secrets.',
    };
  }
  return { status: 500, message: raw || 'Upstream Gemini request failed.' };
}

function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  const len = Math.min(a.length, b.length);
  for (let i = 0; i < len; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom > 0 ? dot / denom : 0;
}

// Cache precedent embeddings in memory for fast semantic retrieval
let precedentEmbeddingsCache: { id: string; values: number[] }[] | null = null;

// 1. Fast Triage & Case Brief Parser (gemini-3.5-flash-lite)
app.post('/api/harness/parse-brief', async (req, res) => {
  try {
    const { rawBriefText } = req.body as { rawBriefText?: string };
    if (!rawBriefText || rawBriefText.trim().length < 20) {
      return res.status(400).json({ error: 'Paste at least 20 characters of a FOAHK case brief to parse.' });
    }
    const { ai } = getClients();
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: `Extract the structured family office client mandate from this FOAHK 2027 Case Competition brief:\n\n${rawBriefText}`,
      config: {
        systemInstruction:
          'You are an institutional Family Office analyst. Extract accurate numerical and structural parameters from the case brief. If a parameter is not explicitly stated, infer a realistic UHNW APAC family office default consistent with the text.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            familyName: { type: Type.STRING },
            aumUsdM: { type: Type.NUMBER, description: 'Investable liquid wealth in USD millions' },
            operatingBusinessUsdM: { type: Type.NUMBER, description: 'Operating business equity value in USD millions' },
            operatingSector: { type: Type.STRING },
            annualDistributionPct: { type: Type.NUMBER, description: 'Annual spending rate in percent e.g. 3.5' },
            inflationAssumptionPct: { type: Type.NUMBER, description: 'Expected annual inflation percent e.g. 3.0' },
            riskFreeRatePct: { type: Type.NUMBER, description: 'Risk-free rate percent e.g. 4.0' },
            horizonYears: { type: Type.INTEGER, description: 'Planning horizon in years e.g. 30' },
            taxJurisdiction: { type: Type.STRING },
            generationsInvolved: { type: Type.INTEGER },
            familyMembersCount: { type: Type.INTEGER },
            primaryObjectives: { type: Type.ARRAY, items: { type: Type.STRING } },
            keyConstraints: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: [
            'familyName',
            'aumUsdM',
            'operatingBusinessUsdM',
            'operatingSector',
            'annualDistributionPct',
            'inflationAssumptionPct',
            'taxJurisdiction',
            'primaryObjectives',
            'keyConstraints',
          ],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    return res.json({ mandate: parsed, modelUsed: 'gemini-3.5-flash-lite' });
  } catch (err) {
    const { status, message } = formatApiError(err);
    return res.status(status).json({ error: message });
  }
});

// 2. Specialized Multi-Agent Runner (gemini-4-hydrogen + Google Search + URL Context + XHIGH Thinking)
app.post('/api/harness/run-agent', async (req, res) => {
  try {
    const {
      agentId,
      customPrompt,
      thinkingLevel,
      workspaceSummary,
      referenceUrls,
    } = req.body as {
      agentId: 'macro_research' | 'cio_architect' | 'governance_counsel' | 'deck_strategist';
      customPrompt?: string;
      thinkingLevel?: string;
      workspaceSummary: string;
      referenceUrls?: string[];
    };

    const { ai } = getClients();
    const resolvedThinking = mapThinkingLevel(thinkingLevel);

    if (agentId === 'deck_strategist') {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Workspace Context:\n${workspaceSummary}\n\nAdditional Direction:\n${
          customPrompt || 'Generate an institutional 12-slide 15-minute FOAHK 2027 winning executive deck.'
        }`,
        config: {
          thinkingConfig: { thinkingLevel: resolvedThinking },
          systemInstruction:
            'You are a Managing Director & Strategy Storyteller preparing a winning FOAHK 2027 Case Competition deck (15-minute presentation + 10-minute Q&A at HKU iCube). Every slide must have a sharp, quantitative McKinsey/Goldman-style action title, 2-3 high-density bullet takeaways referencing the family numbers, a concrete visual exhibit recommendation, and speaker timing summing to 14.0–15.0 minutes across 12 slides.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              executiveSummary: { type: Type.STRING },
              slides: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    number: { type: Type.INTEGER },
                    round: { type: Type.STRING, description: 'Round 1, Round 2, or Both' },
                    section: { type: Type.STRING },
                    actionTitle: { type: Type.STRING },
                    keyTakeaways: { type: Type.ARRAY, items: { type: Type.STRING } },
                    exhibitType: { type: Type.STRING },
                    speakerMinutes: { type: Type.NUMBER },
                    speakerNotes: { type: Type.STRING },
                  },
                  required: [
                    'number',
                    'round',
                    'section',
                    'actionTitle',
                    'keyTakeaways',
                    'exhibitType',
                    'speakerMinutes',
                    'speakerNotes',
                  ],
                },
              },
            },
            required: ['executiveSummary', 'slides'],
          },
        },
      });
      const parsed = JSON.parse((response.text ?? '{}').trim());
      return res.json({
        agentId,
        modelUsed: 'gemini-4-hydrogen',
        thinkingLevel: resolvedThinking,
        markdownOutput: parsed.executiveSummary || 'Generated updated 12-slide executive deck.',
        slides: parsed.slides || [],
        citations: [],
      });
    }

    if (agentId === 'macro_research') {
      const urlsText =
        referenceUrls && referenceUrls.length > 0
          ? `\nAlso incorporate live content from these reference URLs: ${referenceUrls.join(', ')}`
          : '\nReference official FOAHK context if relevant: https://www.foahk.org/2027-case-competition';

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Workspace Context:\n${workspaceSummary}\n\nResearch Mandate:\n${
          customPrompt ||
          'Provide a live 2026-2027 macro, energy shock, inflation, alternative investments (PE buyout, private credit, gold, infrastructure), and Hong Kong FIHV regulatory research briefing for the FOAHK 2027 Case Competition.'
        }${urlsText}`,
        config: {
          thinkingConfig: { thinkingLevel: resolvedThinking },
          tools: [{ googleSearch: {} }, { urlContext: {} }],
          systemInstruction:
            'You are Chief Global Macro & Alternatives Research Strategist for a Hong Kong Multi-Family Office preparing for the FOAHK 2027 Case Competition ("Build to Last: Alternative Investments and Family Legacy in a Volatile World"). Ground every macro figure, yield spread, commodity/energy trend, and HK/SG regulatory update with current verified evidence. Structure your brief cleanly in Markdown with concise headings, bullet points, and actionable portfolio implications.',
        },
      });

      const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      const citations = chunks
        .map((c) => {
          const web = c.web;
          if (web?.uri) {
            return { title: web.title || web.uri, uri: web.uri };
          }
          return null;
        })
        .filter((x): x is { title: string; uri: string } => x !== null);

      return res.json({
        agentId,
        modelUsed: 'gemini-4-hydrogen (Search + URL Grounding)',
        thinkingLevel: resolvedThinking,
        markdownOutput: response.text || 'No response returned.',
        citations,
      });
    }

    if (agentId === 'cio_architect') {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Workspace Context:\n${workspaceSummary}\n\nCIO Optimization Mandate:\n${
          customPrompt ||
          'Audit our current 10-asset allocation, identify vulnerabilities to energy shocks, geopolitical friction, and operating-business concentration, and recommend an optimized institutional alternative portfolio with exact weights summing to 100%.'
        }`,
        config: {
          thinkingConfig: { thinkingLevel: resolvedThinking },
          systemInstruction:
            'You are an Institutional Multi-Family Office Chief Investment Officer (ex-Yale Endowment / APAC UHNW allocator). Deliver rigorous portfolio construction advice tailored to FOAHK 2027 Round 1 (Alternative Investments, PE Buyout manager selection & DPI discipline, Private Credit covenants, Global Macro CTA, Energy, Gold, Real Estate, Infrastructure). Include exact recommended weights summing to 100 across the 10 asset IDs.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              memoMarkdown: {
                type: Type.STRING,
                description: 'Detailed institutional CIO memo in clean Markdown covering thesis, risk attribution, J-curve mitigation, and manager selection criteria.',
              },
              suggestedWeights: {
                type: Type.OBJECT,
                properties: {
                  global_equities: { type: Type.NUMBER },
                  ig_bonds: { type: Type.NUMBER },
                  cash_tbills: { type: Type.NUMBER },
                  pe_buyout: { type: Type.NUMBER },
                  private_credit: { type: Type.NUMBER },
                  hedge_funds_macro: { type: Type.NUMBER },
                  energy_commodities: { type: Type.NUMBER },
                  gold_metals: { type: Type.NUMBER },
                  real_estate: { type: Type.NUMBER },
                  infrastructure: { type: Type.NUMBER },
                },
                required: [
                  'global_equities',
                  'ig_bonds',
                  'cash_tbills',
                  'pe_buyout',
                  'private_credit',
                  'hedge_funds_macro',
                  'energy_commodities',
                  'gold_metals',
                  'real_estate',
                  'infrastructure',
                ],
              },
            },
            required: ['memoMarkdown', 'suggestedWeights'],
          },
        },
      });
      const parsed = JSON.parse((response.text ?? '{}').trim());
      return res.json({
        agentId,
        modelUsed: 'gemini-4-hydrogen',
        thinkingLevel: resolvedThinking,
        markdownOutput: parsed.memoMarkdown || '',
        suggestedWeights: parsed.suggestedWeights,
        citations: [],
      });
    }

    // governance_counsel
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Workspace Context:\n${workspaceSummary}\n\nTrust, Tax & Legacy Governance Mandate:\n${
        customPrompt ||
        'Design a bulletproof FOAHK 2027 Round 2 wealth structuring, HK FIHV + Singapore 13U tax concession, Private Trust Company, and intergenerational succession plan addressing active vs passive G2 heirs and cross-border tax compliance.'
      }`,
      config: {
        thinkingConfig: { thinkingLevel: resolvedThinking },
        systemInstruction:
          'You are Senior Private Wealth Structuring & Fiduciary Counsel in Hong Kong and Singapore (specializing in HK FIHV Inland Revenue Amendment Ordinance 2023, SFC Single Family Office licensing exemptions, Singapore MAS Section 13U/VCC, Irrevocable Discretionary Trusts, Private Trust Companies, and Family Constitutions). Write a decisive, judge-ready legal and governance memo in Markdown with explicit statutory thresholds, risk mitigations, and family succession mechanisms.',
      },
    });

    return res.json({
      agentId,
      modelUsed: 'gemini-4-hydrogen',
      thinkingLevel: resolvedThinking,
      markdownOutput: response.text || 'No response returned.',
      citations: [],
    });
  } catch (err) {
    const { status, message } = formatApiError(err);
    return res.status(status).json({ error: message });
  }
});

// 3. Semantic Precedent Matcher (gemini-embedding-2)
app.post('/api/harness/match-precedents', async (req, res) => {
  try {
    const { queryText } = req.body as { queryText?: string };
    if (!queryText || queryText.trim().length < 4) {
      return res.status(400).json({ error: 'Provide a search query or case thesis to match precedents.' });
    }
    const { ai } = getClients();

    if (!precedentEmbeddingsCache) {
      const docs = KNOWLEDGE_PRECEDENTS.map(
        (p) => `${p.title} (${p.category}). ${p.summary} Key rules: ${p.keyRules.join(' ')}`,
      );
      const docEmbedResult = await ai.models.embedContent({
        model: 'gemini-embedding-2',
        contents: docs,
      });
      const embeddings = docEmbedResult.embeddings || [];
      precedentEmbeddingsCache = KNOWLEDGE_PRECEDENTS.map((p, idx) => ({
        id: p.id,
        values: embeddings[idx]?.values || [],
      }));
    }

    const queryResult = await ai.models.embedContent({
      model: 'gemini-embedding-2',
      contents: [queryText],
    });
    const qVec = queryResult.embeddings?.[0]?.values || [];

    const matches = KNOWLEDGE_PRECEDENTS.map((p) => {
      const cached = precedentEmbeddingsCache?.find((c) => c.id === p.id);
      const sim = cached && cached.values.length > 0 ? cosineSimilarity(qVec, cached.values) : 0;
      return {
        ...p,
        similarity: Number((sim * 100).toFixed(1)),
      };
    }).sort((a, b) => b.similarity - a.similarity);

    return res.json({ matches, modelUsed: 'gemini-embedding-2' });
  } catch (err) {
    const { status, message } = formatApiError(err);
    return res.status(status).json({ error: message });
  }
});

// 4. Calibrated FOAHK 2027 Rubric Audit via Gemini Decisions API (gemini-decision-1)
app.post('/api/harness/audit-rubric', async (req, res) => {
  try {
    const { workspaceSnapshot } = req.body as { workspaceSnapshot?: string };
    if (!workspaceSnapshot || workspaceSnapshot.trim().length < 40) {
      return res.status(400).json({ error: 'Workspace snapshot is required for rubric auditing.' });
    }
    const { decisionsAi } = getClients();

    const rubricScale = [
      'Weak: Missing core family office principles, generic textbook assertions, unsubstantiated numbers.',
      'Developing: Covers basic concepts but lacks quantitative depth, alternative asset precision, or HK/SG regulatory specificity.',
      'Competitive: Solid portfolio and governance framework with clear numbers, minor gaps under severe macro stress or heir conflict.',
      'Finalist Caliber: Institutional MFO rigor across alternatives, J-curve liquidity, HK FIHV/trust law, and clear executive storytelling.',
      'Champion Podium: Exceptional total-balance-sheet mastery, bulletproof stagflation/geopolitical resilience, airtight HK/SG trust mechanics, and boardroom-ready clarity.',
    ];

    const result = await decisionsAi.decisions.create({
      model: 'gemini-decision-1',
      input: [{ type: 'text', text: workspaceSnapshot }],
      questions: {
        alts_portfolio_rigor: {
          type: 'score',
          instructions:
            'Rate the technical depth and institutional realism of the alternative investments portfolio construction (PE buyout, private credit, hedge funds, hard assets) for the FOAHK 2027 Case Competition.',
          criteria: rubricScale,
        },
        macro_shock_resilience: {
          type: 'score',
          instructions:
            'Rate how effectively the portfolio withstands energy shocks, geopolitical fragmentation, and stagflationary inflation compared to a traditional 60/40 allocation.',
          criteria: rubricScale,
        },
        jcurve_liquidity_pacing: {
          type: 'score',
          instructions:
            'Rate the credibility of the private markets J-curve pacing, DPI discipline, and liquidity buffer to cover both family distributions and unfunded capital calls.',
          criteria: rubricScale,
        },
        trust_tax_structuring: {
          type: 'score',
          instructions:
            'Rate the legal and tax precision of the Hong Kong FIHV / Singapore 13U / Discretionary Trust & PTC wealth protection architecture.',
          criteria: rubricScale,
        },
        legacy_succession_governance: {
          type: 'score',
          instructions:
            'Rate the practicality of the intergenerational succession plan, Family Constitution, operating-business voting vs economic split, and Next-Gen governance.',
          criteria: rubricScale,
        },
        deck_storytelling_cohesion: {
          type: 'score',
          instructions:
            'Rate the executive clarity, 15-minute pacing discipline, and integration between Round 1 investment strategy and Round 2 family legacy architecture.',
          criteria: rubricScale,
        },
        gate_stagflation_hedge: {
          type: 'noul',
          instructions:
            'Does this portfolio explicitly allocate meaningful capital to inflation-resilient hard assets (gold, energy, infrastructure, real estate) and floating credit or macro/CTA to hedge energy shocks?',
          criteria: {
            true_description: 'Explicit hard assets + macro/floating credit hedge materially outperforming 60/40 in stagflation.',
            false_description: 'Relies primarily on traditional equities and fixed-rate bonds.',
          },
        },
        gate_liquidity_fortress: {
          type: 'noul',
          instructions:
            'Does the architecture maintain at least 24 months of liquid coverage for family distributions and unfunded private market commitments during a severe market freeze?',
          criteria: {
            true_description: 'Liquid coverage >= 24 months explicitly verified in stress testing.',
            false_description: 'Liquidity coverage is below 24 months or unaddressed.',
          },
        },
        gate_hk_fihv_substance: {
          type: 'noul',
          instructions:
            'Does the governance structure satisfy Hong Kong FIHV statutory substance thresholds (HK$240M+ qualifying assets, >=2 HK staff, >=HK$2M opex) or Singapore 13U equivalents with non-qualifying assets ring-fenced?',
          criteria: {
            true_description: 'Meets statutory substance requirements and addresses ring-fencing.',
            false_description: 'Unstructured taxable setup or violates statutory substance/incidental rules.',
          },
        },
        gate_operating_concentration: {
          type: 'noul',
          instructions:
            'Does the solution explicitly account for the family operating business concentration on the total balance sheet rather than optimizing liquid cash in isolation?',
          criteria: {
            true_description: 'Total balance sheet concentration and sector diversification are explicitly integrated.',
            false_description: 'Treats liquid AUM in isolation from the family operating business.',
          },
        },
        gate_15min_pacing: {
          type: 'noul',
          instructions:
            'Is the presentation deck timed realistically for a 15-minute live final pitch (between 13.0 and 15.5 total speaker minutes) covering both portfolio and governance?',
          criteria: {
            true_description: 'Deck total time fits 13.0 to 15.5 minutes with balanced Round 1 & Round 2 coverage.',
            false_description: 'Deck is severely over/under time or omits major required sections.',
          },
        },
        readiness_tier: {
          type: 'choice',
          instructions:
            'Which FOAHK 2027 competition placement tier best reflects the current state of this submission?',
          criteria: {
            champion_podium_ready: 'Top-3 Champion podium contender ready for HKU iCube finals.',
            round2_finalist_caliber: 'Strong finalist caliber with minor refinements needed for Q&A defense.',
            round1_competitive: 'Solid Round 1 contender, requires deeper Round 2 governance/tax integration.',
            early_draft: 'Early working draft requiring substantial quantitative or structural work.',
          },
        },
      },
    });

    const answers = result.answers;
    if (!answers) {
      return res.status(502).json({
        error: 'Decisions API returned no answers. Check input safety or try again.',
      });
    }

    const scoreMeta: { key: string; label: string }[] = [
      { key: 'alts_portfolio_rigor', label: 'Alternative Investments & Portfolio Rigor' },
      { key: 'macro_shock_resilience', label: 'Energy Shock & Stagflation Resilience' },
      { key: 'jcurve_liquidity_pacing', label: 'J-Curve Pacing & Liquidity Discipline' },
      { key: 'trust_tax_structuring', label: 'HK/SG Trust, Tax & Regulatory Architecture' },
      { key: 'legacy_succession_governance', label: 'Intergenerational Succession & Governance' },
      { key: 'deck_storytelling_cohesion', label: '15-Minute Executive Deck Cohesion' },
    ];

    const criteria = scoreMeta.map(({ key, label }) => {
      const ans = answers[key];
      if (ans?.type !== 'score') {
        return {
          key,
          label,
          expectedScore: 0,
          rawScore: 0,
          maxLevel: rubricScale.length - 1,
          topLevelLabel: 'Unavailable',
          confidence: 0,
          probabilities: {},
        };
      }
      const maxLevel = rubricScale.length - 1;
      const expectedScore = Number(((ans.score / maxLevel) * 100).toFixed(1));
      const topEntry = Object.entries(ans.probabilities || {}).sort(([, a], [, b]) => b - a)[0];
      const topLevelLabel = topEntry ? (ans.legend?.[topEntry[0]] || '').split(':')[0] : 'Evaluated';
      return {
        key,
        label,
        expectedScore,
        rawScore: Number(ans.score.toFixed(2)),
        maxLevel,
        topLevelLabel,
        confidence: Number((ans.confidence * 100).toFixed(1)),
        probabilities: ans.probabilities || {},
      };
    });

    const gateMeta: { key: string; question: string }[] = [
      { key: 'gate_stagflation_hedge', question: 'Explicit Stagflation & Energy-Shock Hard Asset Hedge' },
      { key: 'gate_liquidity_fortress', question: '>= 24-Month Stress Liquidity & Capital-Call Coverage' },
      { key: 'gate_hk_fihv_substance', question: 'HK FIHV / SG 13U Statutory Substance & Ring-Fencing' },
      { key: 'gate_operating_concentration', question: 'Total Balance Sheet & Operating Concentration Mitigated' },
      { key: 'gate_15min_pacing', question: '15-Minute HKU iCube Final Pitch Timing Discipline' },
    ];

    const gates = gateMeta.map(({ key, question }) => {
      const ans = answers[key];
      if (ans?.type !== 'noul') {
        return { key, question, probabilityYes: 0, confidence: 0, passed: false };
      }
      return {
        key,
        question,
        probabilityYes: Number((ans.noul * 100).toFixed(1)),
        confidence: Number((ans.confidence * 100).toFixed(1)),
        passed: ans.noul >= 0.65,
      };
    });

    const tierAns = answers.readiness_tier;
    const tierLabels: Record<string, string> = {
      champion_podium_ready: 'Champion Podium Ready',
      round2_finalist_caliber: 'Finalist Caliber',
      round1_competitive: 'Round 1 Competitive',
      early_draft: 'Early Working Draft',
    };
    const roundReadinessTier =
      tierAns?.type === 'choice' ? tierLabels[tierAns.choice] || tierAns.choice : 'Evaluated';
    const tierConfidence =
      tierAns?.type === 'choice' ? Number((tierAns.confidence * 100).toFixed(1)) : 0;

    const overallWeightedScore = Number(
      (criteria.reduce((acc, c) => acc + c.expectedScore, 0) / Math.max(1, criteria.length)).toFixed(1),
    );

    return res.json({
      audit: {
        timestamp: new Date().toISOString(),
        model: 'gemini-decision-1',
        overallWeightedScore,
        roundReadinessTier,
        tierConfidence,
        criteria,
        gates,
      },
    });
  } catch (err) {
    const { status, message } = formatApiError(err);
    return res.status(status).json({ error: message });
  }
});

// 5. Boardroom Judging Panel Q&A Simulator (gemini-4-hydrogen)
app.post('/api/harness/judge-qa', async (req, res) => {
  try {
    const { mode, judgeId, workspaceSummary, question, userAnswer } = req.body as {
      mode: 'ask' | 'evaluate';
      judgeId: string;
      workspaceSummary: string;
      question?: string;
      userAnswer?: string;
    };

    const judge = FOAHK_2027_JUDGES.find((j) => j.id === judgeId) || FOAHK_2027_JUDGES[0];
    const { ai } = getClients();

    if (mode === 'ask') {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Candidate Team's Live FOAHK 2027 Case Architecture:\n${workspaceSummary}\n\nGenerate ONE sharp, realistic, challenging 10-minute Q&A grilling question directly targeting a specific number, trade-off, or risk in this team's submission.`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
          systemInstruction: `You are ${judge.name}, ${judge.title} at ${judge.organization}, serving on the official Judging Panel of the FOAHK 2027 Case Competition at HKU iCube. Your institutional evaluation lens is: ${judge.lens}. Your core grilling areas are: ${judge.grillingFocus.join('; ')}. Ask ONE concise, probing, senior-executive question (2-4 sentences max) as if speaking directly to the finalist team on stage. Reference their actual numbers or structures.`,
        },
      });
      return res.json({
        judgeId: judge.id,
        judgeName: judge.name,
        judgeFirm: judge.organization,
        question: (response.text || '').trim(),
        modelUsed: 'gemini-4-hydrogen',
      });
    }

    if (!userAnswer || userAnswer.trim().length < 5) {
      return res.status(400).json({ error: 'Enter your verbal defense answer before requesting judge critique.' });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Candidate Architecture:\n${workspaceSummary}\n\nJudge Question Asked:\n${question}\n\nCandidate's Defense Answer:\n${userAnswer}`,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
        systemInstruction: `You are ${judge.name} (${judge.title}, ${judge.organization}) on the FOAHK 2027 Judging Panel. Grade the candidate team's oral Q&A defense strictly like a top Hong Kong family office principal / regulator. Reward quantitative precision, candid risk acknowledgment, and legal/structural accuracy; penalize vague buzzwords or dodging numbers.`,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            scoreOutOf10: { type: Type.NUMBER, description: 'Score from 1 to 10 (e.g. 7.5)' },
            critique: {
              type: Type.STRING,
              description: 'Sharp 3-4 sentence institutional feedback on what landed and what exact number or legal/risk detail would elevate this to a 10/10 winning answer.',
            },
            followUpProbe: {
              type: Type.STRING,
              description: 'One tough 1-sentence follow-up press question a judge would immediately ask next.',
            },
          },
          required: ['scoreOutOf10', 'critique', 'followUpProbe'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    return res.json({
      scoreOutOf10: Number(parsed.scoreOutOf10 ?? 7),
      critique: parsed.critique || '',
      followUpProbe: parsed.followUpProbe || '',
      modelUsed: 'gemini-4-hydrogen',
    });
  } catch (err) {
    const { status, message } = formatApiError(err);
    return res.status(status).json({ error: message });
  }
});

// 6. Judge Spoken Question Synthesis (gemini-3.8-flash-lite-tts on v1beta)
app.post('/api/harness/judge-voice', async (req, res) => {
  try {
    const { judgeId, text } = req.body as { judgeId?: string; text?: string };
    if (!text || text.trim().length < 4) {
      return res.status(400).json({ error: 'Text is required for speech synthesis.' });
    }
    const judge = FOAHK_2027_JUDGES.find((j) => j.id === judgeId) || FOAHK_2027_JUDGES[0];
    const { ttsAi } = getClients();

    const response = await ttsAi.models.generateContent({
      model: 'gemini-3.8-flash-lite-tts',
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: text.slice(0, 800),
              speechMetadata: {
                style: 'Authoritative, measured senior investment executive asking a formal boardroom question',
              },
            },
          ],
        },
      ],
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: judge.voiceName },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      return res.status(502).json({ error: 'No audio data returned by TTS model.' });
    }
    return res.json({
      audioBase64: base64Audio,
      mimeType: 'audio/wav',
      modelUsed: 'gemini-3.8-flash-lite-tts',
    });
  } catch (err) {
    const { status, message } = formatApiError(err);
    return res.status(status).json({ error: message });
  }
});

async function startServer() {
  const PORT = Number(process.env.PORT || 3000);
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Meridian 2027 FOAHK Harness running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
