import { useState } from 'react';
import { AlertCircle, Check, ExternalLink, Layers, Loader2, Play, Search } from 'lucide-react';
import { buildWorkspaceSummaryText } from '../lib/workspaceExport';
import { normalizeWeights } from '../lib/quantModels';
import type {
  AgentRunRecord,
  DecisionsAuditResult,
  DeckSlide,
  PortfolioWeights,
  PrecedentMatch,
  WorkspaceState,
} from '../types/case';

interface AiHarnessViewProps {
  workspace: WorkspaceState;
  onAddAgentRun: (run: AgentRunRecord) => void;
  onApplySuggestedWeights: (weights: PortfolioWeights) => void;
  onApplyGeneratedSlides: (slides: DeckSlide[]) => void;
  onSaveAudit: (audit: DecisionsAuditResult) => void;
}

const AGENTS = [
  {
    id: 'macro_research' as const,
    name: 'Global Macro & Alts Research Agent',
    model: 'gemini-4-hydrogen + Google Search + URL Context',
    role: 'Live 2026–2027 energy shocks, inflation, PE buyout spreads, gold/infrastructure data & HK FIHV updates with verified web citations.',
    defaultPrompt:
      'Research the latest 2026-2027 macroeconomic environment (energy shocks, inflation persistence, private credit spreads, PE buyout DPI trends, physical gold central bank demand, and Hong Kong FIHV family office tax updates) and synthesize 5 high-conviction portfolio implications for our FOAHK 2027 case.',
  },
  {
    id: 'cio_architect' as const,
    name: 'CIO Alternative Portfolio Architect',
    model: 'gemini-4-hydrogen (XHIGH Reasoning + Structured JSON)',
    role: 'Audits our 10-asset portfolio, solves operating-business concentration & J-curve drag, and outputs optimized weights you can apply in 1 click.',
    defaultPrompt:
      'Critique our current 10-asset allocation against the FOAHK 2027 volatile-world theme and the family operating-business concentration. Propose an institutional portfolio with exact weights summing to 100%, manager-selection criteria (DPI discipline), and liquidity tiering.',
  },
  {
    id: 'governance_counsel' as const,
    name: 'HK/SG Trust, Tax & Legacy Counsel',
    model: 'gemini-4-hydrogen (XHIGH Reasoning)',
    role: 'Designs HK FIHV + Singapore 13U/VCC structures, SFC licensing exemptions, Irrevocable Discretionary Trust + PTC, and G2/G3 succession mechanics.',
    defaultPrompt:
      'Draft a Round 2 legal, tax, and family governance architecture tailored to our client mandate. Address HK FIHV statutory substance & 5% incidental cap, cross-border US/UK/SG heir tax traps, PTC governance, and active-vs-passive sibling equity alignment.',
  },
  {
    id: 'deck_strategist' as const,
    name: 'Executive 15-Min Deck Strategist',
    model: 'gemini-4-hydrogen (Structured Slide Architect)',
    role: 'Synthesizes your live portfolio numbers, stress tests, and governance architecture into a complete 12-slide, 15-minute HKU iCube final deck.',
    defaultPrompt:
      'Build a cohesive, quantitative 12-slide executive deck timed to 14.5 minutes that unifies our Round 1 alternative portfolio and Round 2 trust & succession plan for the FOAHK 2027 judges.',
  },
];

export function AiHarnessView({
  workspace,
  onAddAgentRun,
  onApplySuggestedWeights,
  onApplyGeneratedSlides,
  onSaveAudit,
}: AiHarnessViewProps) {
  const [selectedAgentId, setSelectedAgentId] = useState<AgentRunRecord['agentId']>('macro_research');
  const [thinkingLevel, setThinkingLevel] = useState<'XHIGH' | 'HIGH' | 'MEDIUM' | 'LOW'>('HIGH');
  const [customPrompt, setCustomPrompt] = useState(AGENTS[0].defaultPrompt);
  const [referenceUrl, setReferenceUrl] = useState('https://www.foahk.org/2027-case-competition');
  const [running, setRunning] = useState(false);
  const [runError, setRunError] = useState<string | null>(null);
  const [appliedBanner, setAppliedBanner] = useState<string | null>(null);

  // Autonomous 3-stage pipeline state
  const [pipelineStage, setPipelineStage] = useState<string | null>(null);
  const [pipelineError, setPipelineError] = useState<string | null>(null);
  const [pipelineResult, setPipelineResult] = useState<string | null>(null);

  // Semantic Precedent Matcher state (gemini-embedding-2)
  const [precedentQuery, setPrecedentQuery] = useState(
    'Hong Kong FIHV 5% incidental income rule for physical gold and real estate plus PE buyout J-curve pacing',
  );
  const [matchingPrecedents, setMatchingPrecedents] = useState(false);
  const [precedentError, setPrecedentError] = useState<string | null>(null);
  const [precedentMatches, setPrecedentMatches] = useState<PrecedentMatch[]>([]);

  const activeAgent = AGENTS.find((a) => a.id === selectedAgentId) || AGENTS[0];

  function selectAgent(id: AgentRunRecord['agentId']) {
    setSelectedAgentId(id);
    const found = AGENTS.find((a) => a.id === id);
    if (found) {
      setCustomPrompt(found.defaultPrompt);
      if (id === 'cio_architect' || id === 'governance_counsel') {
        setThinkingLevel('XHIGH');
      } else {
        setThinkingLevel('HIGH');
      }
    }
    setRunError(null);
    setAppliedBanner(null);
  }

  async function handleRunAgent() {
    setRunning(true);
    setRunError(null);
    setAppliedBanner(null);
    try {
      const workspaceSummary = buildWorkspaceSummaryText(workspace);
      const res = await fetch('/api/harness/run-agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agentId: selectedAgentId,
          customPrompt,
          thinkingLevel,
          workspaceSummary,
          referenceUrls:
            selectedAgentId === 'macro_research' && referenceUrl.trim()
              ? [referenceUrl.trim()]
              : [],
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Agent execution failed.');
      }

      const record: AgentRunRecord = {
        id: `run_${Date.now()}`,
        agentId: selectedAgentId,
        agentName: activeAgent.name,
        modelUsed: data.modelUsed,
        thinkingLevel: data.thinkingLevel || thinkingLevel,
        timestamp: new Date().toISOString(),
        promptSummary: customPrompt.slice(0, 140),
        markdownOutput: data.markdownOutput || '',
        citations: data.citations || [],
        suggestedWeights: data.suggestedWeights,
      };
      onAddAgentRun(record);

      if (selectedAgentId === 'deck_strategist' && Array.isArray(data.slides) && data.slides.length > 0) {
        const formattedSlides: DeckSlide[] = data.slides.map((s: Omit<DeckSlide, 'id'>, idx: number) => ({
          ...s,
          id: `ai_slide_${Date.now()}_${idx}`,
          number: idx + 1,
          round: s.round === 'Round 1' || s.round === 'Round 2' ? s.round : 'Both',
        }));
        onApplyGeneratedSlides(formattedSlides);
        setAppliedBanner(`Updated Pitch Deck Studio with ${formattedSlides.length} AI-architected slides.`);
      }
    } catch (err) {
      setRunError(err instanceof Error ? err.message : 'Agent request failed.');
    } finally {
      setRunning(false);
    }
  }

  async function handleMatchPrecedents() {
    if (!precedentQuery.trim()) return;
    setMatchingPrecedents(true);
    setPrecedentError(null);
    try {
      const res = await fetch('/api/harness/match-precedents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ queryText: precedentQuery }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Embedding search failed.');
      }
      setPrecedentMatches(data.matches || []);
    } catch (err) {
      setPrecedentError(err instanceof Error ? err.message : 'Unable to run semantic retrieval.');
    } finally {
      setMatchingPrecedents(false);
    }
  }

  async function handleRunFullPipeline() {
    setPipelineError(null);
    setPipelineResult(null);
    const summary = buildWorkspaceSummaryText(workspace);
    try {
      setPipelineStage('Stage 1/3 · Running Live Macro & Geopolitical Research (Google Search)...');
      const r1 = await fetch('/api/harness/run-agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agentId: 'macro_research',
          thinkingLevel: 'HIGH',
          workspaceSummary: summary,
          customPrompt:
            'Synthesize 2026-2027 energy shocks, inflation, PE buyout DPI, private credit spreads, ESG taxonomy trends, and HK FIHV updates into 4 crisp implications.',
          referenceUrls: ['https://www.foahk.org/2027-case-competition'],
        }),
      });
      const d1 = await r1.json();
      if (!r1.ok) throw new Error(d1.error || 'Stage 1 Macro Research failed.');
      onAddAgentRun({
        id: `pipe_s1_${Date.now()}`,
        agentId: 'macro_research',
        agentName: 'Pipeline Stage 1 · Macro Research',
        modelUsed: d1.modelUsed,
        thinkingLevel: 'HIGH',
        timestamp: new Date().toISOString(),
        promptSummary: 'Full War-Room Pipeline: Live Macro & Geopolitical Grounding',
        markdownOutput: d1.markdownOutput || '',
        citations: d1.citations || [],
      });

      setPipelineStage('Stage 2/3 · Optimizing Portfolio & ESG/Tax Architecture (XHIGH Thinking)...');
      const r2 = await fetch('/api/harness/run-agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agentId: 'cio_architect',
          thinkingLevel: 'XHIGH',
          workspaceSummary: `${summary}\n\nFresh Macro Findings:\n${(d1.markdownOutput || '').slice(0, 2200)}`,
          customPrompt:
            'Given our live quantitative metrics, ESG targets, cross-border HK/SG tax profile, and fresh macro brief, recommend an optimized institutional 10-asset allocation and key judge defense points.',
        }),
      });
      const d2 = await r2.json();
      if (!r2.ok) throw new Error(d2.error || 'Stage 2 CIO Architect failed.');
      onAddAgentRun({
        id: `pipe_s2_${Date.now()}`,
        agentId: 'cio_architect',
        agentName: 'Pipeline Stage 2 · CIO Portfolio Architect',
        modelUsed: d2.modelUsed,
        thinkingLevel: 'XHIGH',
        timestamp: new Date().toISOString(),
        promptSummary: 'Full War-Room Pipeline: XHIGH Portfolio Optimization',
        markdownOutput: d2.markdownOutput || '',
        citations: [],
        suggestedWeights: d2.suggestedWeights,
      });

      setPipelineStage('Stage 3/3 · Scoring Submission via Decisions API (gemini-decision-1)...');
      const r3 = await fetch('/api/harness/audit-rubric', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ workspaceSnapshot: summary }),
      });
      const d3 = await r3.json();
      if (!r3.ok) throw new Error(d3.error || 'Stage 3 Rubric Audit failed.');
      if (d3.audit) {
        onSaveAudit(d3.audit);
      }
      setPipelineResult(
        `3-stage pipeline completed. Calibrated score: ${d3.audit?.overallWeightedScore ?? '--'}/100 (${d3.audit?.roundReadinessTier ?? 'Evaluated'}). Review Stage 1–2 briefs below or inspect Judge Red-Team.`,
      );
    } catch (err) {
      setPipelineError(err instanceof Error ? err.message : 'Pipeline execution interrupted.');
    } finally {
      setPipelineStage(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Multi-Model Harness Architecture Strip */}
      <section className="bg-white border border-slate-200 p-6">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-[#0B2545]">
              Multi-Model AI Harness &amp; Agent Orchestrator
            </h1>
            <p className="text-xs text-slate-600 mt-1 max-w-3xl">
              Specialized server-side AI routing across five distinct Gemini model classes — live web
              grounding, XHIGH deep reasoning, fast brief extraction, semantic embeddings, and
              calibrated rubric scoring — all grounded in your live FOAHK 2027 quantitative, ESG,
              and cross-border tax state.
            </p>
          </div>
          <button
            type="button"
            onClick={handleRunFullPipeline}
            disabled={Boolean(pipelineStage) || running}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#0F766E] text-white text-xs font-semibold hover:bg-[#0D625B] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {pipelineStage ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                Running 3-Stage Pipeline...
              </>
            ) : (
              <>
                <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                Run Full 3-Stage Championship Pipeline
              </>
            )}
          </button>
        </div>

        {pipelineStage && (
          <div className="mt-4 p-3 text-xs font-mono text-[#0B2545] bg-slate-50 border border-slate-300 flex items-center gap-2">
            <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" aria-hidden="true" />
            <span>{pipelineStage}</span>
          </div>
        )}
        {pipelineError && (
          <div className="mt-4 p-3 text-xs text-red-800 bg-red-50 border border-red-200 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{pipelineError}</span>
          </div>
        )}
        {pipelineResult && (
          <div className="mt-4 p-3 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 flex items-start gap-2">
            <Check className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{pipelineResult}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-5 pt-5 border-t border-slate-200">
          {AGENTS.map((agent) => {
            const active = agent.id === selectedAgentId;
            return (
              <button
                key={agent.id}
                type="button"
                onClick={() => selectAgent(agent.id)}
                className={`text-left p-4 border transition-colors cursor-pointer ${
                  active
                    ? 'border-[#0B2545] bg-[#0B2545]/[0.03]'
                    : 'border-slate-200 bg-white hover:border-slate-400'
                }`}
              >
                <p className="text-xs font-mono text-[#9A6B2F] mb-1 truncate">{agent.model}</p>
                <p className="text-sm font-semibold text-slate-900">{agent.name}</p>
                <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{agent.role}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Active Agent Execution Workbench */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-5 bg-white border border-slate-200 p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-[#0B2545]">{activeAgent.name}</h2>
          </div>

          <div>
            <label htmlFor="thinking-depth" className="block text-xs font-medium text-slate-700 mb-1">
              Reasoning Depth (Thinking Level)
            </label>
            <select
              id="thinking-depth"
              value={thinkingLevel}
              onChange={(e) => setThinkingLevel(e.target.value as 'XHIGH' | 'HIGH' | 'MEDIUM' | 'LOW')}
              className="w-full px-3 py-2 text-xs font-mono border border-slate-300 bg-white focus:outline-none focus:border-[#0B2545]"
            >
              <option value="XHIGH">XHIGH — Maximum Multi-Step Synthesis</option>
              <option value="HIGH">HIGH — Balanced Deep Analysis</option>
              <option value="MEDIUM">MEDIUM — Faster Structured Drafts</option>
              <option value="LOW">LOW — Rapid Iteration</option>
            </select>
          </div>

          {selectedAgentId === 'macro_research' && (
            <div>
              <label htmlFor="ref-url" className="block text-xs font-medium text-slate-700 mb-1">
                Optional URL Context Grounding Source
              </label>
              <input
                id="ref-url"
                type="url"
                value={referenceUrl}
                onChange={(e) => setReferenceUrl(e.target.value)}
                placeholder="https://www.foahk.org/2027-case-competition"
                className="w-full px-3 py-2 text-xs font-mono border border-slate-300 bg-white focus:outline-none focus:border-[#0B2545]"
              />
            </div>
          )}

          <div>
            <label htmlFor="agent-prompt" className="block text-xs font-medium text-slate-700 mb-1">
              Agent Directive (automatically receives full live portfolio &amp; mandate context)
            </label>
            <textarea
              id="agent-prompt"
              rows={7}
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              className="w-full p-3 text-xs leading-relaxed border border-slate-300 bg-slate-50 focus:bg-white focus:outline-none focus:border-[#0B2545]"
            />
          </div>

          {runError && (
            <div className="flex items-start gap-2 p-3 text-xs text-red-800 bg-red-50 border border-red-200">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{runError}</span>
            </div>
          )}

          {appliedBanner && (
            <div className="flex items-start gap-2 p-3 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200">
              <Check className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{appliedBanner}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleRunAgent}
            disabled={running}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#0B2545] text-white text-xs font-semibold hover:bg-[#133863] disabled:opacity-60 transition-colors cursor-pointer"
          >
            {running ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                Running {activeAgent.name}...
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                Run {activeAgent.name}
              </>
            )}
          </button>
        </div>

        {/* Agent Output Log & Citation Viewer */}
        <div className="xl:col-span-7 bg-white border border-slate-200 p-6">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200 mb-4">
            <h2 className="text-lg font-semibold text-[#0B2545]">Agent Execution Briefs</h2>
            <span className="text-xs font-mono tabular-nums text-slate-500">
              {workspace.agentRuns.length} saved run{workspace.agentRuns.length === 1 ? '' : 's'}
            </span>
          </div>

          {workspace.agentRuns.length === 0 ? (
            <div className="py-12 text-center border border-dashed border-slate-300 px-6">
              <p className="text-sm font-semibold text-slate-800">No agent memos generated yet</p>
              <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                Select an agent on the left and click Run to execute live web-grounded macro research,
                XHIGH portfolio optimization, or HK/SG trust structuring against your case parameters.
              </p>
            </div>
          ) : (
            <div className="space-y-6 max-h-[640px] overflow-y-auto pr-1">
              {workspace.agentRuns.map((run) => (
                <article key={run.id} className="pb-6 border-b border-slate-200 last:border-b-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{run.agentName}</p>
                      <p className="text-xs text-slate-500 font-mono">
                        {run.modelUsed} · Thinking: {run.thinkingLevel} ·{' '}
                        {new Date(run.timestamp).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                    {run.suggestedWeights && (
                      <button
                        type="button"
                        onClick={() => {
                          const merged = {
                            ...workspace.weights,
                            ...run.suggestedWeights,
                          } as PortfolioWeights;
                          onApplySuggestedWeights(normalizeWeights(merged));
                          setAppliedBanner('Applied CIO recommended weights to Quant & Portfolio Lab.');
                        }}
                        className="px-3 py-1.5 bg-[#0F766E] text-white text-xs font-semibold hover:bg-[#0D625B] transition-colors whitespace-nowrap cursor-pointer"
                      >
                        Apply Suggested Weights to Quant Lab
                      </button>
                    )}
                  </div>

                  <div className="mt-3 text-xs text-slate-700 leading-relaxed whitespace-pre-wrap bg-slate-50 border border-slate-200 p-4 font-sans">
                    {run.markdownOutput}
                  </div>

                  {run.citations && run.citations.length > 0 && (
                    <div className="mt-3">
                      <p className="text-[11px] font-semibold text-slate-600 mb-1.5">
                        Verified Web Grounding Sources ({run.citations.length})
                      </p>
                      <div className="flex flex-wrap gap-x-4 gap-y-1">
                        {run.citations.slice(0, 8).map((c, idx) => (
                          <a
                            key={`${c.uri}_${idx}`}
                            href={c.uri}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-xs text-[#0B2545] hover:underline"
                          >
                            <span className="truncate max-w-[240px]">{c.title}</span>
                            <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Semantic Precedent Matcher (gemini-embedding-2) */}
      <section className="bg-white border border-slate-200 p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
          <div>
            <h2 className="text-lg font-semibold text-[#0B2545]">
              Semantic Institutional Precedent Matcher
            </h2>
            <p className="text-xs text-slate-600">
              Vector-searches the curated HK FIHV, PE Buyout, Private Credit, Stagflation &amp; PTC
              knowledge vault using cosine similarity.
            </p>
          </div>
          <span className="text-xs font-mono text-slate-500">gemini-embedding-2</span>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <label htmlFor="precedent-query" className="sr-only">
            Precedent search query
          </label>
          <input
            id="precedent-query"
            type="text"
            value={precedentQuery}
            onChange={(e) => setPrecedentQuery(e.target.value)}
            placeholder="Describe a structuring, tax, or alternative investment dilemma..."
            className="flex-1 px-3 py-2 text-xs border border-slate-300 bg-white focus:outline-none focus:border-[#0B2545]"
          />
          <button
            type="button"
            onClick={handleMatchPrecedents}
            disabled={matchingPrecedents}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-[#0B2545] text-white text-xs font-semibold hover:bg-[#133863] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {matchingPrecedents ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Search className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            Rank Institutional Precedents
          </button>
        </div>

        {precedentError && (
          <div className="mt-3 flex items-start gap-2 p-2.5 text-xs text-red-800 bg-red-50 border border-red-200">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{precedentError}</span>
          </div>
        )}

        {precedentMatches.length > 0 && (
          <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4">
            {precedentMatches.slice(0, 3).map((m) => (
              <div key={m.id} className="border border-slate-200 p-4">
                <div className="flex items-baseline justify-between gap-2 text-xs mb-1">
                  <span className="text-[#9A6B2F] font-medium">{m.category}</span>
                  <span className="font-mono tabular-nums font-semibold text-[#0B2545]">
                    {m.similarity}% match
                  </span>
                </div>
                <p className="text-sm font-semibold text-slate-900 mb-1.5">{m.title}</p>
                <p className="text-xs text-slate-600 leading-relaxed mb-2.5">{m.summary}</p>
                <ul className="space-y-1 text-[11px] text-slate-600 list-disc pl-4">
                  {m.keyRules.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
