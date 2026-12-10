import type {
  DeckSlide,
  GovernanceState,
  HubArchitectureId,
  PortfolioWeights,
  WorkspaceState,
} from '../types/case';

export interface CompetitionMilestone {
  id: string;
  phase: string;
  dateLabel: string;
  isoDate: string;
  deliverable: string;
  strategicFocus: string;
}

export interface JudgeProfile {
  id: string;
  name: string;
  title: string;
  organization: string;
  lens: string;
  grillingFocus: string[];
  voiceName: 'Charon' | 'Fenrir' | 'Kore' | 'Puck' | 'Zephyr';
}

export interface MentorProfile {
  name: string;
  title: string;
  organization: string;
  specialty: string;
}

export interface HubArchitectureSpec {
  id: HubArchitectureId;
  name: string;
  jurisdiction: string;
  effectiveTaxDragBps: number;
  annualAdminCostUsdK: number;
  keyVehicles: string[];
  regulatoryAnchors: string[];
  pros: string[];
  watchouts: string[];
}

export interface KnowledgePrecedent {
  id: string;
  title: string;
  category: string;
  summary: string;
  keyRules: string[];
}

export const FOAHK_2027_META = {
  title: 'FOAHK 2027 Case Competition',
  subtitle: 'Resilient Wealth Architecture: Investment Strategy and Intergenerational Succession',
  themeTitle: 'Build to Last: Alternative Investments and Family Legacy in a Volatile World',
  themeDescription:
    'Energy shocks, geopolitical tension and inflation are reshaping the investment landscape. Participants construct an alternative-driven resilient portfolio in Round 1, then integrate succession planning, family governance, trusts, and wealth protection into a cohesive family office architecture in Round 2.',
  officialUrl: 'https://www.foahk.org/2027-case-competition',
  finalVenue: 'HKU iCube, Hong Kong (15-min Presentation + 10-min Q&A, English Only)',
  prizes: [
    'Champion: HKD $5,000 + Summer Internship Fast-Track (10+ HK/SG Asset Managers) + FOAHK Hall of Fame',
    '1st Runner Up: HKD $3,000 + Summer Internship Fast-Track (10+ firms)',
    '2nd Runner Up: HKD $2,000 + Summer Internship Fast-Track (10+ firms)',
  ],
};

export const COMPETITION_MILESTONES: CompetitionMilestone[] = [
  {
    id: 'webinar',
    phase: 'Exclusive Training Webinar',
    dateLabel: '12 Dec 2026 · 2:00 PM HKT',
    isoDate: '2026-12-12T14:00:00+08:00',
    deliverable: 'PE Buyout Allocator Briefing (3 Capital Partners) & 2026 Finalist Debrief',
    strategicFocus: 'Capture manager-selection heuristics (DPI vs TVPI, operational alpha, vintage pacing).',
  },
  {
    id: 'registration',
    phase: 'Team Registration Closes',
    dateLabel: '14 Dec 2026 · 11:59 PM HKT',
    isoDate: '2026-12-14T23:59:00+08:00',
    deliverable: 'Up to 4 students (same region), nominated Team Captain',
    strategicFocus: 'Assign dedicated roles: CIO Quant, Alts Specialist, Trust/Tax Counsel, Storyteller.',
  },
  {
    id: 'round1',
    phase: 'Round 1 · Portfolio Architecture',
    dateLabel: '16 Dec – 23 Dec 2026 · 12:00 PM HKT',
    isoDate: '2026-12-23T12:00:00+08:00',
    deliverable: 'Round 1 Deck Submission (7-day sprint)',
    strategicFocus: 'Alternative investment allocation across private markets, hedge funds & hard assets under macro/geopolitical volatility.',
  },
  {
    id: 'round2',
    phase: 'Round 2 · Integrated Family Office',
    dateLabel: '14 Jan – 27 Jan 2027 · 12:00 PM HKT',
    isoDate: '2027-01-27T12:00:00+08:00',
    deliverable: 'Round 2 Integrated Strategy Deck + 1-on-1 Mentor Consultations',
    strategicFocus: 'Unify Round 1 portfolio with succession planning, family constitution, HK/SG trusts, and wealth protection.',
  },
  {
    id: 'finals',
    phase: 'Final Presentation @ HKU iCube',
    dateLabel: '29 Jan 2027 · 2:00 PM – 6:00 PM HKT',
    isoDate: '2027-01-29T14:00:00+08:00',
    deliverable: '15-Minute Live Pitch + 10-Minute Judging Panel Q&A',
    strategicFocus: 'Defend numbers, J-curve liquidity, HK FIHV/SFC compliance, and intergenerational conflict resolution.',
  },
];

export const FOAHK_2027_JUDGES: JudgeProfile[] = [
  {
    id: 'alex_yu',
    name: 'Alex Yu',
    title: 'Co-Founder & CEO',
    organization: '3 Capital Partners Limited',
    lens: 'Private Equity Buyout & Institutional Manager Selection',
    grillingFocus: [
      'DPI vs. TVPI dispersion across buyout quartiles',
      'J-curve mitigation via secondaries & co-investments',
      'Vintage year commitment pacing and unfunded liability stress',
    ],
    voiceName: 'Charon',
  },
  {
    id: 'arthur_fong',
    name: 'Arthur Fong',
    title: 'Managing Director & Senior Advisor',
    organization: 'Wisdom Family Office',
    lens: 'UHNW Multi-Family Office Holistic Balance Sheet & CIO Execution',
    grillingFocus: [
      'Total balance sheet view including illiquid operating business concentration',
      'Liquidity tiering during multi-year market freezes',
      'Fee drag vs net-of-tax real purchasing power across generations',
    ],
    voiceName: 'Fenrir',
  },
  {
    id: 'bonnie_leung',
    name: 'Bonnie Leung',
    title: 'Chair, Family Wealth Management Program',
    organization: 'The University of Hong Kong (HKU)',
    lens: 'Family Governance, Succession Dynamics & Institutional Rigor',
    grillingFocus: [
      'G1 to G2/G3 conflict resolution & voting vs economic rights',
      'Family Constitution enforceability vs legal trust deeds',
      'Next-generation education, meritocracy & governance committees',
    ],
    voiceName: 'Kore',
  },
  {
    id: 'edmond_lau',
    name: 'Edmond Lau',
    title: 'Senior Investment Director',
    organization: 'Far East Consortium International Ltd',
    lens: 'Hard Assets, Real Estate, Infrastructure & Principal Capital',
    grillingFocus: [
      'Inflation pass-through mechanics in real estate & energy infrastructure',
      'Leverage refinancing risk under higher-for-longer rates',
      'Geographic diversification beyond domestic APAC property exposure',
    ],
    voiceName: 'Puck',
  },
  {
    id: 'hampton_tao',
    name: 'Hampton Tao',
    title: 'Investment Manager',
    organization: 'New Heritage Group',
    lens: 'Direct Investments, Downside Protection & Macro Shock Resilience',
    grillingFocus: [
      'Portfolio behavior under simultaneous energy shock + equity drawdown',
      'Covenant quality & recovery rates in private credit',
      'Risk-adjusted alpha vs passive public market equivalents (PME)',
    ],
    voiceName: 'Fenrir',
  },
  {
    id: 'kevin_liem',
    name: 'Kevin Liem',
    title: 'Board Chairperson',
    organization: 'Hong Kong Securities and Investment Institute (HKSI)',
    lens: 'Regulatory Compliance, Fiduciary Duty & HK/SG Hub Structuring',
    grillingFocus: [
      'HK FIHV tax concession eligibility (HK$240M AUM, 2 HK staff, HK$2M opex)',
      'SFC Type 4/9 licensing exemptions for Single Family Offices',
      'CRS/FATCA cross-border reporting, AML/KYC, and trustee fiduciary controls',
    ],
    voiceName: 'Charon',
  },
];

export const FOAHK_2027_MENTORS: MentorProfile[] = [
  {
    name: 'Antoinette Wong',
    title: 'Associate, APAC Family Office',
    organization: 'Apollo',
    specialty: 'Private Credit, Hybrid Value & Institutional Alts',
  },
  {
    name: 'Jamie Cheng',
    title: 'Principal, Global Client Solutions, Hong Kong',
    organization: 'KKR',
    specialty: 'Private Equity, Infrastructure & Portfolio Construction',
  },
  {
    name: 'Jennifer Hsieh',
    title: 'Senior Student Advising Officer, Family Wealth Management',
    organization: 'University of Hong Kong',
    specialty: 'Case Framing, Governance Synthesis & Executive Storytelling',
  },
  {
    name: 'Steven Lee',
    title: 'Head of FIM, External Asset Management',
    organization: 'Standard Chartered Private Bank',
    specialty: 'Custody, Lombard Financing, FX Hedging & EAM Architecture',
  },
  {
    name: 'Sueann Yeo',
    title: 'Managing Director, Head of APAC Global Wealth Solutions',
    organization: 'EQT',
    specialty: 'Evergreen Private Markets, Buyouts & Real Assets',
  },
  {
    name: 'Tony Wong',
    title: 'Managing Director, Head of APAC Sales',
    organization: 'CSOP Asset Management',
    specialty: 'Liquid Sleeves, ETFs, Commodities & Tactical Macro Hedging',
  },
];

export const HUB_ARCHITECTURES: Record<HubArchitectureId, HubArchitectureSpec> = {
  hk_fihv_trust: {
    id: 'hk_fihv_trust',
    name: 'Hong Kong FIHV + Discretionary Trust + PTC',
    jurisdiction: 'Hong Kong SAR (with Offshore Asset-Holding SPVs)',
    effectiveTaxDragBps: 35,
    annualAdminCostUsdK: 420,
    keyVehicles: [
      'Single Family Office (SFO) — SFC Licensing Exempt (single-family carve-out)',
      'Family-owned Investment Holding Vehicle (FIHV) — 0% HK Profits Tax on qualifying Schedule 16C transactions',
      'Irrevocable Discretionary Trust with Private Trust Company (PTC) & Protector Committee',
      'Hong Kong Limited Partnership Fund (LPF) for direct co-investments',
    ],
    regulatoryAnchors: [
      'Inland Revenue (Amendment) (Tax Concessions for Family-owned Investment Holding Vehicles) Ordinance 2023',
      'Minimum HK$240M (~US$31M) aggregate net asset value of Schedule 16C specified assets',
      'Substance requirement: >= 2 qualified full-time HK employees & >= HK$2M annual HK operating expenditure',
      'No capital gains tax, no dividend withholding tax, no estate duty in Hong Kong',
    ],
    pros: [
      '0% Hong Kong profits tax on qualifying securities, private equity, and fund distributions',
      'No prior approval required from IRD (self-assessment regime) — faster setup than Singapore MAS',
      'Direct proximity to Greater Bay Area operating assets and HKEX / APAC deal flow',
    ],
    watchouts: [
      'Strict 5% incidental income threshold on non-qualifying assets (must isolate direct physical real estate/commodities into dedicated SPVs)',
      'Requires robust CRS/AEOI compliance for family members residing in US, UK, or high-tax jurisdictions',
    ],
  },
  dual_hub_hk_sg: {
    id: 'dual_hub_hk_sg',
    name: 'Dual-Hub Architecture: Hong Kong FIHV + Singapore Section 13U',
    jurisdiction: 'Hong Kong SAR + Singapore (Geopolitical & Jurisdictional Diversification)',
    effectiveTaxDragBps: 42,
    annualAdminCostUsdK: 680,
    keyVehicles: [
      'HK FIHV Hub: Greater China / North Asia private equity, operating co-investments & HKEX equities',
      'Singapore Section 13U + Variable Capital Company (VCC): ASEAN, Global Macro, Gold vaulting & US/EU alternatives',
      'Dual-Layer Dynasty Trust (Jersey/Cayman or HK/SG statutory trust) with split PTC governance',
    ],
    regulatoryAnchors: [
      'HK FIHV substance (HK$240M AUM, 2 HK staff, HK$2M opex)',
      'SG MAS Section 13U thresholds (S$50M AUM, 3 investment professionals, tiered local business spend & 10% local investment)',
      'Jurisdictional ring-fencing against regional geopolitical sanctions or capital-control shocks',
    ],
    pros: [
      'Eliminates single-jurisdiction geopolitical & custody tail risk (directly answers 2027 volatile-world theme)',
      'Accesses Singapore physical bullion vaulting (Le Freeport) alongside HK capital markets',
      'Ideal for globally dispersed G2/G3 heirs living across HK, Singapore, London, and North America',
    ],
    watchouts: [
      'Higher fixed governance overhead (~US$680K/yr) — justified primarily for AUM >= US$150M',
      'Requires unified multi-custodian consolidated reporting (Addepar / Masttro) to avoid blind spots',
    ],
  },
  sg_13u_vcc: {
    id: 'sg_13u_vcc',
    name: 'Singapore Section 13U + Variable Capital Company (VCC)',
    jurisdiction: 'Singapore (MAS Regulated Tax Incentive Framework)',
    effectiveTaxDragBps: 45,
    annualAdminCostUsdK: 520,
    keyVehicles: [
      'MAS Section 13U Enhanced-Tier Fund Tax Exemption Scheme',
      'Singapore Variable Capital Company (VCC) umbrella with segregated sub-funds per family branch',
      'Singapore Private Trust Company (PTC) with licensed trust company administrator',
    ],
    regulatoryAnchors: [
      'Minimum S$50M AUM at application with 3 investment professionals (at least 1 non-family)',
      'Minimum 10% or S$10M deployed into Singapore-qualifying investments',
      'MAS AML/CFT vetting and annual statutory declarations',
    ],
    pros: [
      'Segregated VCC sub-funds cleanly separate G2 branch portfolios without cross-liability',
      'Extensive Double Tax Agreement (DTA) network across ASEAN and Europe',
    ],
    watchouts: [
      'MAS approval queue can take 6–12 months; stricter local deployment requirements',
      'Less natural operational integration if the family operating enterprise is anchored in Hong Kong / GBA',
    ],
  },
  unstructured_taxable: {
    id: 'unstructured_taxable',
    name: 'Unstructured Personal Holding / Private Bank Accounts (Baseline)',
    jurisdiction: 'Personal Name / Ad-Hoc Offshore BVI',
    effectiveTaxDragBps: 195,
    annualAdminCostUsdK: 110,
    keyVehicles: [
      'Individual private bank accounts across 3–4 banks',
      'Unprotected direct shareholdings in operating company',
    ],
    regulatoryAnchors: [
      'Exposed to probate freeze upon patriarch passing',
      'No formal FIHV/13U tax shield on cross-border dividends, interest, or estate taxes (e.g. US situs 40% estate tax above $60K)',
    ],
    pros: ['Minimal upfront legal setup cost'],
    watchouts: [
      'Severe estate/withholding tax leakage (~195 bps/yr blended drag + forced liquidation risk at generational transfer)',
      'Zero creditor protection, divorce ring-fencing, or structured conflict resolution',
    ],
  },
};

export const KNOWLEDGE_PRECEDENTS: KnowledgePrecedent[] = [
  {
    id: 'hk_fihv_2023',
    title: 'Hong Kong FIHV Tax Concession Regime (Schedule 16C)',
    category: 'Tax & Structuring',
    summary:
      'Hong Kong Inland Revenue Amendment Ordinance grants 0% profits tax on qualifying investment transactions executed by a Single Family Office managing an FIHV with at least HK$240M in specified assets, 2 full-time HK employees, and HK$2M local operating expenditure.',
    keyRules: [
      '95% family ownership threshold (75% if charitable entity holds up to 25%)',
      'Incidental income cap of 5% — carve out direct real estate or physical commodities into separate SPVs',
      'Self-assessment regime with no prior IRD pre-approval required',
    ],
  },
  {
    id: 'pe_buyout_allocator',
    title: 'Institutional PE Buyout Manager Selection & J-Curve Pacing',
    category: 'Private Markets',
    summary:
      'Top-quartile vs bottom-quartile buyout dispersion exceeds 1,200 bps. Winning allocators prioritize DPI realization discipline, operational EBITDA value creation over financial engineering, and blend LP-led secondaries + co-investments to flatten the Year 1–3 J-curve.',
    keyRules: [
      'Commit steadily across 3–5 vintage years (Takahashi-Alexander pacing) to maintain target NAV',
      'Pair primary buyout funds (60%) with seasoned secondaries (25%) and fee-free co-investments (15%)',
      'Stress-test unfunded capital calls assuming 50% slower distributions during recessions',
    ],
  },
  {
    id: 'stagflation_hard_assets',
    title: 'Stagflation & Energy Shock Playbook: Hard Assets + Trend CTA',
    category: 'Macro & Hard Assets',
    summary:
      'When energy shocks push inflation above 4% while slowing GDP growth, stock-bond correlations turn positive and classic 60/40 suffers double-digit real drawdowns. Combining physical gold, energy/transition infrastructure with CPI-linked contracts, and systematic Global Macro/CTA hedge funds historically preserves positive real crisis alpha.',
    keyRules: [
      'Core infrastructure with regulated CPI pass-through delivers 5–6% cash yield plus inflation protection',
      'Allocated physical gold (vaulted in HK/SG) hedges geopolitical sanctions and fiat debasement',
      'Trend-following CTA & Global Macro strategies provide liquid T+30 crisis alpha to fund private market calls',
    ],
  },
  {
    id: 'private_credit_direct',
    title: 'Senior Secured Private Credit & Floating-Rate Income Cushion',
    category: 'Private Credit',
    summary:
      'First-lien senior secured direct lending to middle-market non-cyclical businesses captures SOFR + 500–600 bps floating yield with strong maintenance covenants, funding annual 3.5% family distributions without forced equity selling in down markets.',
    keyRules: [
      'Favor senior first-lien (LTV < 45%) over covenant-lite mezzanine or distressed debt',
      'Limit single-borrower exposure to < 2% of sleeve and diversify across US, Europe, and APAC',
      'Check interest coverage ratio (ICR > 2.0x) under +150 bps rate shock',
    ],
  },
  {
    id: 'ptc_family_constitution',
    title: 'Private Trust Company (PTC) + Family Constitution Architecture',
    category: 'Legacy & Governance',
    summary:
      'Separating economic enjoyment from operational voting control via an Irrevocable Discretionary Trust administered by a family-controlled Private Trust Company (PTC) protects legacy wealth from probate, divorce, and creditor claims while keeping family stewardship intact.',
    keyRules: [
      'Enshrine non-binding Family Constitution (values, employment policy, dividend policy) alongside binding Trust Deed & Letter of Wishes',
      'Separate Family Council (social/philanthropic cohesion) from Investment Committee (independent CIO + family observer seats)',
      'Establish Next-Gen Sandbox Sleeve (2–3% AUM) for G2/G3 investment apprenticeship under IC oversight',
    ],
  },
  {
    id: 'operating_concentration',
    title: 'Operating Business Concentration & Cross-Generational Liquidity',
    category: 'Balance Sheet Risk',
    summary:
      'Asian family offices often hold 40–70% of total net worth in a single regional industrial, shipping, or real estate operating business. The liquid/alternative investment portfolio must be explicitly negatively correlated to the operating sector to avoid double jeopardy during a regional downturn.',
    keyRules: [
      'Complete Total Balance Sheet Mapping: treat the operating firm as an illiquid high-beta sector position',
      'Exclude or underweight overlapping domestic sectors inside the financial portfolio',
      'Build a 24-month Liquid Fortress Bucket (T-bills + short-duration IG + liquid macro) to cover both family distributions and unfunded PE calls',
    ],
  },
];

export const PORTFOLIO_PRESETS: Record<
  string,
  { name: string; description: string; weights: PortfolioWeights }
> = {
  foahk_endowment: {
    name: 'FOAHK 2027 Endowment Alts',
    description: 'Balanced institutional multi-asset architecture: 32% Public Core, 33% Private Markets, 12% Macro/CTA, 23% Hard Assets.',
    weights: {
      global_equities: 20,
      ig_bonds: 7,
      cash_tbills: 5,
      pe_buyout: 18,
      private_credit: 15,
      hedge_funds_macro: 12,
      energy_commodities: 5,
      gold_metals: 6,
      real_estate: 5,
      infrastructure: 7,
    },
  },
  stagflation_fortress: {
    name: 'Stagflation & Energy Fortress',
    description: 'Defensive inflation-hedged mandate emphasizing Gold, Energy, CPI-linked Infrastructure, Global Macro CTA, and Floating Private Credit.',
    weights: {
      global_equities: 14,
      ig_bonds: 5,
      cash_tbills: 8,
      pe_buyout: 12,
      private_credit: 17,
      hedge_funds_macro: 15,
      energy_commodities: 8,
      gold_metals: 9,
      real_estate: 4,
      infrastructure: 8,
    },
  },
  classic_60_40: {
    name: 'Traditional 60/40 Benchmark',
    description: 'Conventional public equity/bond allocation for stress-test comparison against alternative portfolios.',
    weights: {
      global_equities: 60,
      ig_bonds: 35,
      cash_tbills: 5,
      pe_buyout: 0,
      private_credit: 0,
      hedge_funds_macro: 0,
      energy_commodities: 0,
      gold_metals: 0,
      real_estate: 0,
      infrastructure: 0,
    },
  },
  growth_nextgen: {
    name: 'Long-Horizon Growth & Buyout',
    description: 'Endowment-style 30-year compounding profile leaning into PE Buyout/Secondaries, Infrastructure, and Global Equities.',
    weights: {
      global_equities: 25,
      ig_bonds: 5,
      cash_tbills: 4,
      pe_buyout: 24,
      private_credit: 12,
      hedge_funds_macro: 10,
      energy_commodities: 4,
      gold_metals: 4,
      real_estate: 6,
      infrastructure: 6,
    },
  },
};

export const DEFAULT_GOVERNANCE: GovernanceState = {
  architectureId: 'dual_hub_hk_sg',
  trusteeModel: 'Hybrid PTC + Corporate Protector',
  fihvQualifyingAssetsHkdM: 950,
  hkLocalStaffCount: 4,
  hkLocalOpexHkdM: 6.5,
  nextGenTrainingBudgetPct: 2.5,
  clauses: [
    {
      id: 'c1',
      pillar: 'Trust & Tax',
      title: 'HK FIHV Substance & 5% Incidental Income Ring-Fencing',
      detail: 'Maintain >= HK$240M Schedule 16C assets, 4 HK full-time professionals, and segregate physical real estate/bullion into separate non-FIHV SPVs.',
      completed: true,
      owner: 'Tax Counsel & CFO',
      priority: 'Critical',
    },
    {
      id: 'c2',
      pillar: 'Trust & Tax',
      title: 'Irrevocable Discretionary Trust + Private Trust Company (PTC)',
      detail: 'Ring-fence liquid portfolio and holding shares from probate freeze, divorce division, and operating-business creditor claims.',
      completed: true,
      owner: 'Fiduciary Structuring Lead',
      priority: 'Critical',
    },
    {
      id: 'c3',
      pillar: 'Trust & Tax',
      title: 'Cross-Border Tax Residency Audit (US/UK/HK/SG Heirs)',
      detail: 'Eliminate US-situs estate tax exposure (use Irish UCITS ETFs / offshore blocker funds) and verify CRS/FATCA reporting for G2 overseas heirs.',
      completed: false,
      owner: 'Cross-Border Tax Advisor',
      priority: 'Critical',
    },
    {
      id: 'c4',
      pillar: 'Succession',
      title: 'Dual-Class Share Split: Operating Voting vs Economic Equity',
      detail: 'Consolidate operating business voting control in an Executive Steering Trust while equalizing dividend rights across active and non-active G2 siblings.',
      completed: true,
      owner: 'Patriarch & Succession Lead',
      priority: 'Critical',
    },
    {
      id: 'c5',
      pillar: 'Succession',
      title: 'Next-Gen Investment Apprenticeship & 2.5% Sandbox Mandate',
      detail: 'Establish a $6.25M mentored impact/venture sleeve where G2/G3 heirs pitch deals to independent Investment Committee veterans before assuming board seats.',
      completed: true,
      owner: 'CIO & Family Council',
      priority: 'High',
    },
    {
      id: 'c6',
      pillar: 'Family Constitution',
      title: 'Formal Family Constitution & Dividend Distribution Policy',
      detail: 'Codify 3.5% real spending rule (Yale smoothed average), family employment meritocracy rules (3 yrs external experience required), and dispute mediation protocol.',
      completed: false,
      owner: 'Family Governance Chair',
      priority: 'High',
    },
    {
      id: 'c7',
      pillar: 'Family Constitution',
      title: 'Philanthropy & Impact Mandate (Section 88 HK Charitable Vehicle)',
      detail: 'Carve out 5% endowment into a Hong Kong Section 88 charitable foundation chaired by G2/G3 to unite family branches around climate transition and education.',
      completed: false,
      owner: 'G2 Philanthropy Lead',
      priority: 'Standard',
    },
    {
      id: 'c8',
      pillar: 'Regulatory & Risk',
      title: 'SFC Single Family Office Exemption & Independent Risk Charter',
      detail: 'Confirm single-family intra-group structure requires no SFC Type 9 license; institute quarterly stress-testing, custodian concentration caps (<35% per bank), and cybersecurity controls.',
      completed: true,
      owner: 'Chief Compliance Officer',
      priority: 'Critical',
    },
  ],
};

export const DEFAULT_SLIDES: DeckSlide[] = [
  {
    id: 's1',
    number: 1,
    round: 'Both',
    section: 'Opening',
    actionTitle: 'Build to Last: A Dual-Hub, Inflation-Resilient Wealth Architecture for Three Generations',
    keyTakeaways: [
      'Executive thesis: Shift from concentrated APAC operating risk & public 60/40 into an all-weather 68% alternative/hard-asset institutional portfolio.',
      'Integrated Round 2 pillar: Dual-hub HK FIHV + Singapore 13U structure anchored by an Irrevocable Discretionary Trust and Private Trust Company.',
    ],
    exhibitType: 'Title & 3-Pillar Executive Summary Strip',
    speakerMinutes: 0.75,
    speakerNotes: 'Hook the panel immediately with the headline outcome: +165 bps real return uplift, 42% lower stagflation drawdown vs 60/40, and $48M+ 30-year tax alpha.',
  },
  {
    id: 's2',
    number: 2,
    round: 'Both',
    section: 'Client Diagnosis',
    actionTitle: 'Total Balance Sheet Audit Reveals 48% Operating Concentration & Acute Inflation Vulnerability',
    keyTakeaways: [
      'Mapping both $250M investable liquidity and $180M maritime/industrial operating equity exposes heavy APAC trade-cycle correlation.',
      'Existing personal accounts leak ~195 bps/yr in tax/fee drag and face severe probate and sibling-dispute risk upon G1 transition.',
    ],
    exhibitType: 'Total Balance Sheet Heatmap + Family Tree Matrix',
    speakerMinutes: 1.0,
    speakerNotes: 'Directly addresses Arthur Fong (Wisdom FO) lens: never optimize the financial portfolio in isolation from the operating business.',
  },
  {
    id: 's3',
    number: 3,
    round: 'Round 1',
    section: 'Macro Regime',
    actionTitle: '2026–2036 Volatile Regime: Energy Shocks & Geopolitics Break the 60/40 Stock-Bond Hedge',
    keyTakeaways: [
      'Supply-side energy shocks and trade fragmentation drive positive equity-bond correlations, eroding sovereign bond ballast.',
      'Family offices require explicit real-asset inflation pass-through, floating-rate credit income, and uncorrelated trend-following crisis alpha.',
    ],
    exhibitType: 'Regime Shift Matrix: 2010–2020 Disinflation vs 2026–2036 Volatility',
    speakerMinutes: 1.0,
    speakerNotes: 'Anchor in current grounded macro data: oil supply premia, fiscal deficits, central bank gold accumulation.',
  },
  {
    id: 's4',
    number: 4,
    round: 'Round 1',
    section: 'Strategic Asset Allocation',
    actionTitle: 'Target 4-Bucket Portfolio Delivers 8.4%+ Net Return with 45% Lower Volatility than Equities',
    keyTakeaways: [
      'Public Core (32%): Global quality equities, short-duration IG, T-bills — excludes redundant APAC shipping/property beta.',
      'Private Markets (33%): PE Buyout/Secondaries (18%) + First-Lien Senior Private Credit (15%) funding 3.5% annual distributions.',
      'Absolute Return (12%) & Hard Assets (23%): Global Macro/CTA, Physical Gold, Energy, Core CPI-linked Infrastructure & Real Estate.',
    ],
    exhibitType: 'Asset Allocation vs Risk Contribution Dual Bar Chart',
    speakerMinutes: 1.5,
    speakerNotes: 'Highlight risk parity insight: Equities are 20% of capital but ~34% of risk; Hard Assets & Macro diversify tail risk.',
  },
  {
    id: 's5',
    number: 5,
    round: 'Round 1',
    section: 'Private Equity & Manager Selection',
    actionTitle: 'Blending Primary Buyouts with Secondaries & Co-Investments Flattens the J-Curve by Year 3',
    keyTakeaways: [
      'Manager discipline (3 Capital Partners lens): Screen strictly for DPI > 0.7x by Year 6 and operational EBITDA expansion (>60% of value creation).',
      'Takahashi-Alexander commitment pacing deploys $16.5M/yr across 5 vintages; 25% LP-led secondaries eliminate early cash drag.',
    ],
    exhibitType: '10-Year J-Curve Cash Flow & DPI/TVPI Pacing Chart',
    speakerMinutes: 1.25,
    speakerNotes: 'Tailored directly to Alex Yu (3 Capital Partners) and Jamie Cheng (KKR) / Sueann Yeo (EQT) private markets criteria.',
  },
  {
    id: 's6',
    number: 6,
    round: 'Round 1',
    section: 'Private Credit & Hard Assets',
    actionTitle: 'Floating-Rate Direct Lending & Real Assets Create a Self-Funding Inflation Shield',
    keyTakeaways: [
      'Senior secured private credit (SOFR + 525 bps, LTV < 45%) generates cash yield covering family distributions without forced asset sales.',
      'Core energy-transition infrastructure, vaulted physical gold (HK/SG), and energy equities provide direct CPI pass-through.',
    ],
    exhibitType: 'Yield & Inflation-Beta Scatter Plot by Sleeve',
    speakerMinutes: 1.0,
    speakerNotes: 'Addresses Edmond Lau (Far East Consortium) & Hampton Tao (New Heritage) focus on real asset underwriting and downside protection.',
  },
  {
    id: 's7',
    number: 7,
    round: 'Round 1',
    section: 'Stress Testing & Liquidity',
    actionTitle: 'Stress Tests Confirm Superior Downside Protection Across 5 Macro & Geopolitical Shocks',
    keyTakeaways: [
      'Under an Energy Shock + Stagflation scenario, portfolio outperforms 60/40 benchmark by +950 bps+ while preserving liquidity.',
      '24+ months of Liquidity Coverage Ratio (T-bills + liquid macro + cash yield) covers both family spending and unfunded PE calls during a 2008-style freeze.',
    ],
    exhibitType: '5-Scenario Stress Test Drawdown Chart vs 60/40 Benchmark',
    speakerMinutes: 1.25,
    speakerNotes: 'Walk the panel through the exact numbers from the Quant Lab stress-testing model.',
  },
  {
    id: 's8',
    number: 8,
    round: 'Round 2',
    section: 'Jurisdictional Architecture',
    actionTitle: 'Dual-Hub HK FIHV + Singapore 13U Captures 0% Tax Concessions While Hedging Geopolitics',
    keyTakeaways: [
      'HK FIHV anchors North Asia/Greater Bay Area holdings (0% profits tax on Schedule 16C assets, 4 HK staff, HK$6.5M opex — comfortably above HK$240M/2-staff statutory floor).',
      'Singapore 13U + VCC ring-fences ASEAN/Global alternatives and vaulted bullion for overseas G2 heirs.',
    ],
    exhibitType: 'Legal & Custody Entity Architecture Flowchart',
    speakerMinutes: 1.5,
    speakerNotes: 'Crucial for Kevin Liem (HKSI): explicitly mention the 5% incidental income cap and SFC Single Family Office licensing exemption.',
  },
  {
    id: 's9',
    number: 9,
    round: 'Round 2',
    section: 'Trust & Wealth Protection',
    actionTitle: 'Irrevocable Discretionary Trust with Hybrid PTC Balances Asset Protection & Family Stewardship',
    keyTakeaways: [
      'Protects $250M portfolio from probate freeze, matrimonial claims, and operating-company liabilities without surrendering strategic oversight.',
      'Cross-border tax audit neutralizes 40% US-situs estate tax via Irish UCITS / offshore blockers for US-educated G2 heir.',
    ],
    exhibitType: 'Trust Deed, PTC Board & Protector Governance Diagram',
    speakerMinutes: 1.25,
    speakerNotes: 'Show why a Hybrid PTC (family members + independent fiduciary directors) prevents sham-trust challenges.',
  },
  {
    id: 's10',
    number: 10,
    round: 'Round 2',
    section: 'Succession & Family Governance',
    actionTitle: 'Three-Council Governance & Next-Gen Sandbox Aligns Active Operators with Passive Heirs',
    keyTakeaways: [
      'Separate Operating Business Voting Trust (active G2 operator) from Equalized Economic Dividends + Family Council (all 3 G2 siblings).',
      '2.5% ($6.25M) Next-Gen Sandbox sleeve trains G2/G3 heirs in institutional IC memo writing and risk governance.',
    ],
    exhibitType: 'Family Governance Charter & 3-Generation Transition Roadmap',
    speakerMinutes: 1.25,
    speakerNotes: 'Directly speaks to Bonnie Leung (HKU): show practical conflict mediation mechanics, not vague platitudes.',
  },
  {
    id: 's11',
    number: 11,
    round: 'Both',
    section: '30-Year Quantitative Impact',
    actionTitle: 'Monte Carlo Proof: Architecture Preserves Real Purchasing Power in 88%+ of 30-Year Paths',
    keyTakeaways: [
      'After 3.5% annual distributions and 3.0% inflation, median real wealth compounds significantly while unstructured taxable holdings erode.',
      'Dual-hub tax optimization alone generates tens of millions in cumulative 30-year intergenerational tax alpha.',
    ],
    exhibitType: '30-Year Monte Carlo Fan Chart (P10 / P50 / P90 vs Unstructured)',
    speakerMinutes: 1.25,
    speakerNotes: 'Tie Round 1 (Investment Alpha) and Round 2 (Tax & Governance Alpha) into one unified 30-year quantitative exhibit.',
  },
  {
    id: 's12',
    number: 12,
    round: 'Both',
    section: 'Implementation & Roadmap',
    actionTitle: 'Phased 18-Month Execution Roadmap De-Risks Transition, Custody & Governance Launch',
    keyTakeaways: [
      'Months 1–3: Incorporate HK FIHV & PTC, appoint 3 tier-1 custodians (<35% cap each), deploy Liquid Core & Gold/CTA hedges.',
      'Months 4–12: Ratify Family Constitution, initiate Vintage-1 Private Credit & Secondary PE pacing, launch Next-Gen IC Charter.',
      'Months 13–18: Activate Singapore 13U VCC sub-funds, complete first annual audit & stress-test review.',
    ],
    exhibitType: '18-Month Gantt Execution & KPI Governance Dashboard',
    speakerMinutes: 1.0,
    speakerNotes: 'Close decisively at 14:00–14:30 leaving a crisp 30-second buffer before the 15:00 buzzer, primed for the 10-minute Q&A.',
  },
];

export const DEFAULT_WORKSPACE: WorkspaceState = {
  mandate: {
    familyName: 'Kowloon Pacific Maritime & Industrial Family',
    aumUsdM: 250,
    operatingBusinessUsdM: 180,
    operatingSector: 'APAC Maritime Logistics & Commercial Property',
    annualDistributionPct: 3.5,
    inflationAssumptionPct: 3.0,
    riskFreeRatePct: 4.0,
    horizonYears: 30,
    taxJurisdiction: 'Hong Kong SAR (G1/G2) + UK & US Tax-Resident Heirs (G2)',
    generationsInvolved: 3,
    familyMembersCount: 11,
    primaryObjectives: [
      'Preserve real purchasing power above CPI + 3.5% annual family distributions across 30+ years',
      'Reduce correlation to APAC shipping/property operating business via global alternatives & hard assets',
      'Establish institutional HK/SG family office governance & trust protection ahead of G1 patriarch retirement',
    ],
    keyConstraints: [
      'Minimum 24 months of family distributions + unfunded capital calls held in liquid T+30 assets',
      'No direct leverage exceeding 15% of liquid portfolio; zero single-custodian concentration above 35%',
      'Must qualify for Hong Kong FIHV 0% tax concession while ring-fencing non-qualifying hard assets',
    ],
    rawBriefText:
      'FOAHK 2027 Case Simulation: The Chan family built a $180M APAC maritime logistics and industrial property group headquartered in Hong Kong and recently completed a partial liquidity event yielding $250M in investable cash. Amid heightened energy-price volatility, Middle East & APAC geopolitical friction, and sticky 3%+ inflation, the 68-year-old patriarch (G1) seeks an institutional Multi-Family Office solution. Three G2 children have divergent profiles: eldest leads the operating firm in Hong Kong, second is a tech entrepreneur in Singapore, and third is a US-educated academic with philanthropy focus. The family requires $8.75M/year (3.5%) in inflation-adjusted distributions, downside protection against stagflation, and a durable succession, trust, and governance architecture.',
  },
  weights: { ...PORTFOLIO_PRESETS.foahk_endowment.weights },
  governance: DEFAULT_GOVERNANCE,
  taxProfile: {
    hkHeirSharePct: 35,
    sgHeirSharePct: 35,
    usHeirSharePct: 20,
    ukHeirSharePct: 10,
    usSitusEquityPct: 32,
    useOffshoreBlockerUcits: true,
    ringFenceNonQualifyingSpv: true,
    yearsToG1Transfer: 12,
    yearsToG2Transfer: 28,
    expectedPreTaxReturnPct: 7.8,
  },
  esgConfig: {
    peClimateTransitionTilt: true,
    privateCreditSustainabilityLinked: true,
    energyCleanTransitionTilt: true,
    realEstateGreenCertified: true,
    infraRenewablesFocus: true,
    excludeFossilThermalCoal: true,
  },
  slides: DEFAULT_SLIDES,
  agentRuns: [],
  lastAudit: null,
  qaHistory: [],
  lastSavedAt: new Date().toISOString(),
};
