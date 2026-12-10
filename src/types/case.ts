export type WorkspaceTab =
  | 'brief'
  | 'quant'
  | 'agents'
  | 'governance'
  | 'deck'
  | 'judges';

export type AssetClassId =
  | 'global_equities'
  | 'ig_bonds'
  | 'cash_tbills'
  | 'pe_buyout'
  | 'private_credit'
  | 'hedge_funds_macro'
  | 'energy_commodities'
  | 'gold_metals'
  | 'real_estate'
  | 'infrastructure';

export type PortfolioWeights = Record<AssetClassId, number>;

export interface AssetClassSpec {
  id: AssetClassId;
  name: string;
  shortName: string;
  bucket: 'Public Core' | 'Private Markets' | 'Absolute Return' | 'Hard Assets';
  expectedReturn: number; // annual nominal decimal e.g. 0.085
  volatility: number; // annual std dev decimal e.g. 0.16
  feeBps: number; // all-in annual fee drag in bps
  liquidWithin90Days: number; // 0 to 1 fraction
  inflationBeta: number; // sensitivity to unexpected inflation
  yieldRate: number; // annual cash yield decimal
  color: string;
}

export interface ClientMandate {
  familyName: string;
  aumUsdM: number;
  operatingBusinessUsdM: number;
  operatingSector: string;
  annualDistributionPct: number;
  inflationAssumptionPct: number;
  riskFreeRatePct: number;
  horizonYears: number;
  taxJurisdiction: string;
  generationsInvolved: number;
  familyMembersCount: number;
  primaryObjectives: string[];
  keyConstraints: string[];
  rawBriefText: string;
}

export interface PortfolioMetrics {
  totalWeight: number;
  expectedNominalReturn: number;
  expectedRealReturn: number;
  netReturnAfterFees: number;
  annualizedVolatility: number;
  sharpeRatio: number;
  weightedFeeBps: number;
  liquid90DayPct: number;
  alternativesPct: number;
  hardAssetsPct: number;
  cashYieldPct: number;
  inflationHedgeScore: number;
  riskContributions: Record<AssetClassId, number>;
}

export interface StressScenarioResult {
  id: string;
  name: string;
  macroContext: string;
  portfolioReturn: number;
  benchmark6040Return: number;
  outperformanceBps: number;
  dollarImpactUsdM: number;
  liquidityCoverageMonths: number;
  status: 'Resilient' | 'Watch' | 'Vulnerable';
}

export interface MonteCarloYearPoint {
  year: number;
  p10: number;
  p25: number;
  p50: number;
  p75: number;
  p90: number;
  unstructuredP50: number;
}

export interface MonteCarloResult {
  points: MonteCarloYearPoint[];
  preservationProbability: number; // P(Real Wealth Year N >= Start AUM)
  medianEndingRealUsdM: number;
  unstructuredMedianEndingUsdM: number;
  cumulativeTaxAlphaUsdM: number;
  p10EndingRealUsdM: number;
  p90EndingRealUsdM: number;
}

export interface JCurveYearPoint {
  year: number;
  capitalCallsUsdM: number;
  distributionsUsdM: number;
  netCashFlowUsdM: number;
  cumulativeNetUsdM: number;
  privateNavUsdM: number;
  dpi: number;
  tvpi: number;
}

export interface JCurveResult {
  points: JCurveYearPoint[];
  totalPrivateTargetUsdM: number;
  annualCommitmentUsdM: number;
  peakFundingTroughUsdM: number;
  breakevenYear: number | null;
  year10Dpi: number;
  year10Tvpi: number;
}

export type HubArchitectureId =
  | 'hk_fihv_trust'
  | 'dual_hub_hk_sg'
  | 'sg_13u_vcc'
  | 'unstructured_taxable';

export interface GovernanceClause {
  id: string;
  pillar: 'Trust & Tax' | 'Succession' | 'Family Constitution' | 'Regulatory & Risk';
  title: string;
  detail: string;
  completed: boolean;
  owner: string;
  priority: 'Critical' | 'High' | 'Standard';
}

export interface GovernanceState {
  architectureId: HubArchitectureId;
  trusteeModel: 'Private Trust Company (PTC)' | 'Licensed Corporate Trustee' | 'Hybrid PTC + Corporate Protector';
  fihvQualifyingAssetsHkdM: number;
  hkLocalStaffCount: number;
  hkLocalOpexHkdM: number;
  nextGenTrainingBudgetPct: number;
  clauses: GovernanceClause[];
}

export interface DeckSlide {
  id: string;
  number: number;
  round: 'Round 1' | 'Round 2' | 'Both';
  section: string;
  actionTitle: string;
  keyTakeaways: string[];
  exhibitType: string;
  speakerMinutes: number;
  speakerNotes: string;
}

export interface GroundingCitation {
  title: string;
  uri: string;
}

export interface AgentRunRecord {
  id: string;
  agentId: 'macro_research' | 'cio_architect' | 'governance_counsel' | 'deck_strategist';
  agentName: string;
  modelUsed: string;
  thinkingLevel: string;
  timestamp: string;
  promptSummary: string;
  markdownOutput: string;
  citations: GroundingCitation[];
  suggestedWeights?: Partial<PortfolioWeights>;
}

export interface PrecedentMatch {
  id: string;
  title: string;
  category: string;
  summary: string;
  similarity: number;
  keyRules: string[];
}

export interface RubricCriterionResult {
  key: string;
  label: string;
  expectedScore: number; // 0 to 100 normalized
  rawScore: number;
  maxLevel: number;
  topLevelLabel: string;
  confidence: number;
  probabilities: Record<string, number>;
}

export interface ComplianceGateResult {
  key: string;
  question: string;
  probabilityYes: number;
  confidence: number;
  passed: boolean;
}

export interface DecisionsAuditResult {
  timestamp: string;
  model: string;
  overallWeightedScore: number;
  roundReadinessTier: string;
  tierConfidence: number;
  criteria: RubricCriterionResult[];
  gates: ComplianceGateResult[];
}

export interface JudgeQaTurn {
  id: string;
  judgeId: string;
  judgeName: string;
  judgeFirm: string;
  question: string;
  userAnswer?: string;
  critique?: string;
  scoreOutOf10?: number;
  followUpProbe?: string;
  timestamp: string;
}

export interface TaxTransferProfile {
  hkHeirSharePct: number;
  sgHeirSharePct: number;
  usHeirSharePct: number;
  ukHeirSharePct: number;
  usSitusEquityPct: number;
  useOffshoreBlockerUcits: boolean;
  ringFenceNonQualifyingSpv: boolean;
  yearsToG1Transfer: number;
  yearsToG2Transfer: number;
  expectedPreTaxReturnPct: number;
}

export interface TaxStructureComparison {
  id: 'hk_fihv_trust' | 'sg_13u_vcc' | 'dual_hub_hk_sg' | 'offshore_trust_only' | 'unstructured_taxable';
  name: string;
  shortName: string;
  jurisdictionSummary: string;
  annualTaxDragBps: number;
  annualTaxCostUsdM: number;
  annualSubstanceCostUsdK: number;
  g1ToG2EstateTaxUsdM: number;
  g2ToG3EstateTaxUsdM: number;
  totalEstateTaxLeakageUsdM: number;
  ending30YrNetWealthUsdM: number;
  total30YrTaxSavedUsdM: number;
  complianceRisk: 'Low' | 'Moderate' | 'High';
  keyTakeaway: string;
}

export interface EsgMandateConfig {
  peClimateTransitionTilt: boolean;
  privateCreditSustainabilityLinked: boolean;
  energyCleanTransitionTilt: boolean;
  realEstateGreenCertified: boolean;
  infraRenewablesFocus: boolean;
  excludeFossilThermalCoal: boolean;
}

export interface AssetEsgMetric {
  assetId: AssetClassId;
  assetName: string;
  weightPct: number;
  envScore: number;
  socScore: number;
  govScore: number;
  compositeScore: number;
  carbonIntensityWaci: number; // tCO2e / $M revenue
  greenTaxonomyPct: number;
  sfdrClass: 'Article 6' | 'Article 8' | 'Article 9';
  edciReportingCoveragePct: number;
  returnImpactBps: number;
}

export interface EsgPortfolioSummary {
  overallScore: number;
  envScore: number;
  socScore: number;
  govScore: number;
  portfolioWaci: number;
  benchmark6040Waci: number;
  waciReductionPct: number;
  greenTaxonomyAlignmentPct: number;
  article8And9SharePct: number;
  privateMarketsEdciCoveragePct: number;
  netReturnImpactBps: number;
  carbonTaxShockOutperformanceBps: number;
  sleeveBreakdown: AssetEsgMetric[];
}

export interface WorkspaceState {
  mandate: ClientMandate;
  weights: PortfolioWeights;
  governance: GovernanceState;
  taxProfile: TaxTransferProfile;
  esgConfig: EsgMandateConfig;
  slides: DeckSlide[];
  agentRuns: AgentRunRecord[];
  lastAudit: DecisionsAuditResult | null;
  qaHistory: JudgeQaTurn[];
  lastSavedAt: string;
}
