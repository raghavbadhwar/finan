import type {
  AssetClassId,
  AssetClassSpec,
  ClientMandate,
  JCurveResult,
  JCurveYearPoint,
  MonteCarloResult,
  MonteCarloYearPoint,
  PortfolioMetrics,
  PortfolioWeights,
  StressScenarioResult,
} from '../types/case';

export const ASSET_CLASSES: AssetClassSpec[] = [
  {
    id: 'global_equities',
    name: 'Global Quality Equities',
    shortName: 'Global Eq',
    bucket: 'Public Core',
    expectedReturn: 0.082,
    volatility: 0.165,
    feeBps: 22,
    liquidWithin90Days: 1.0,
    inflationBeta: 0.25,
    yieldRate: 0.02,
    color: '#0B2545',
  },
  {
    id: 'ig_bonds',
    name: 'Short-Duration Sovereign & IG Bonds',
    shortName: 'IG Bonds',
    bucket: 'Public Core',
    expectedReturn: 0.047,
    volatility: 0.055,
    feeBps: 15,
    liquidWithin90Days: 1.0,
    inflationBeta: -0.35,
    yieldRate: 0.045,
    color: '#335C81',
  },
  {
    id: 'cash_tbills',
    name: 'USD/HKD T-Bills & Liquidity Reserve',
    shortName: 'Cash/T-Bills',
    bucket: 'Public Core',
    expectedReturn: 0.04,
    volatility: 0.01,
    feeBps: 8,
    liquidWithin90Days: 1.0,
    inflationBeta: 0.15,
    yieldRate: 0.04,
    color: '#64748B',
  },
  {
    id: 'pe_buyout',
    name: 'PE Buyout & LP Secondaries',
    shortName: 'PE Buyout',
    bucket: 'Private Markets',
    expectedReturn: 0.128,
    volatility: 0.195,
    feeBps: 165,
    liquidWithin90Days: 0.0,
    inflationBeta: 0.2,
    yieldRate: 0.015,
    color: '#1D4ED8',
  },
  {
    id: 'private_credit',
    name: 'Senior Secured Private Credit',
    shortName: 'Priv Credit',
    bucket: 'Private Markets',
    expectedReturn: 0.096,
    volatility: 0.088,
    feeBps: 115,
    liquidWithin90Days: 0.15,
    inflationBeta: 0.45,
    yieldRate: 0.088,
    color: '#0F766E',
  },
  {
    id: 'hedge_funds_macro',
    name: 'Global Macro & Trend CTA Hedge Funds',
    shortName: 'Macro/CTA',
    bucket: 'Absolute Return',
    expectedReturn: 0.078,
    volatility: 0.095,
    feeBps: 150,
    liquidWithin90Days: 0.85,
    inflationBeta: 0.65,
    yieldRate: 0.02,
    color: '#4338CA',
  },
  {
    id: 'energy_commodities',
    name: 'Energy & Strategic Commodities',
    shortName: 'Energy/Cmdty',
    bucket: 'Hard Assets',
    expectedReturn: 0.074,
    volatility: 0.21,
    feeBps: 55,
    liquidWithin90Days: 0.95,
    inflationBeta: 1.35,
    yieldRate: 0.032,
    color: '#B45309',
  },
  {
    id: 'gold_metals',
    name: 'Allocated Physical Gold (HK/SG Vault)',
    shortName: 'Physical Gold',
    bucket: 'Hard Assets',
    expectedReturn: 0.058,
    volatility: 0.145,
    feeBps: 25,
    liquidWithin90Days: 1.0,
    inflationBeta: 0.95,
    yieldRate: 0.0,
    color: '#9A6B2F',
  },
  {
    id: 'real_estate',
    name: 'Core+ Logistics & Living Real Estate',
    shortName: 'Real Estate',
    bucket: 'Hard Assets',
    expectedReturn: 0.079,
    volatility: 0.125,
    feeBps: 95,
    liquidWithin90Days: 0.1,
    inflationBeta: 0.72,
    yieldRate: 0.048,
    color: '#7C2D12',
  },
  {
    id: 'infrastructure',
    name: 'Core Energy & Digital Infrastructure',
    shortName: 'Infrastructure',
    bucket: 'Hard Assets',
    expectedReturn: 0.089,
    volatility: 0.11,
    feeBps: 105,
    liquidWithin90Days: 0.1,
    inflationBeta: 0.88,
    yieldRate: 0.052,
    color: '#15803D',
  },
];

export const ASSET_IDS: AssetClassId[] = ASSET_CLASSES.map((a) => a.id);

// Institutional 10x10 correlation matrix aligned to ASSET_CLASSES order:
// [eq, bond, cash, pe, credit, macro, energy, gold, re, infra]
const CORRELATION_MATRIX: number[][] = [
  [1.00, 0.22, 0.02, 0.78, 0.54, 0.05, 0.28, 0.04, 0.56, 0.48], // global_equities
  [0.22, 1.00, 0.25, 0.12, 0.28, -0.08, -0.18, 0.24, 0.20, 0.26], // ig_bonds
  [0.02, 0.25, 1.00, 0.00, 0.15, 0.10, 0.05, 0.08, 0.04, 0.08], // cash_tbills
  [0.78, 0.12, 0.00, 1.00, 0.62, 0.04, 0.25, 0.02, 0.58, 0.50], // pe_buyout
  [0.54, 0.28, 0.15, 0.62, 1.00, 0.08, 0.22, 0.06, 0.48, 0.44], // private_credit
  [0.05, -0.08, 0.10, 0.04, 0.08, 1.00, 0.32, 0.26, 0.05, 0.12], // hedge_funds_macro
  [0.28, -0.18, 0.05, 0.25, 0.22, 0.32, 1.00, 0.38, 0.26, 0.36], // energy_commodities
  [0.04, 0.24, 0.08, 0.02, 0.06, 0.26, 0.38, 1.00, 0.12, 0.18], // gold_metals
  [0.56, 0.20, 0.04, 0.58, 0.48, 0.05, 0.26, 0.12, 1.00, 0.60], // real_estate
  [0.48, 0.26, 0.08, 0.50, 0.44, 0.12, 0.36, 0.18, 0.60, 1.00], // infrastructure
];

export function normalizeWeights(weights: PortfolioWeights): PortfolioWeights {
  const sum = ASSET_IDS.reduce((acc, id) => acc + Math.max(0, weights[id] || 0), 0);
  if (sum <= 0) {
    return {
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
    };
  }
  const normalized = {} as PortfolioWeights;
  let running = 0;
  ASSET_IDS.forEach((id, idx) => {
    if (idx === ASSET_IDS.length - 1) {
      normalized[id] = Math.max(0, Number((100 - running).toFixed(1)));
    } else {
      const val = Number((((Math.max(0, weights[id] || 0)) / sum) * 100).toFixed(1));
      normalized[id] = val;
      running += val;
    }
  });
  return normalized;
}

export function computePortfolioMetrics(
  weights: PortfolioWeights,
  mandate: Pick<ClientMandate, 'inflationAssumptionPct' | 'riskFreeRatePct'>,
): PortfolioMetrics {
  const totalWeight = ASSET_IDS.reduce((acc, id) => acc + Math.max(0, weights[id] || 0), 0);
  const wVec = ASSET_IDS.map((id) => (totalWeight > 0 ? Math.max(0, weights[id] || 0) / totalWeight : 0));

  let expectedNominalReturn = 0;
  let weightedFeeBps = 0;
  let liquid90DayPct = 0;
  let alternativesPct = 0;
  let hardAssetsPct = 0;
  let cashYieldPct = 0;
  let inflationHedgeScore = 0;

  ASSET_CLASSES.forEach((asset, i) => {
    const w = wVec[i];
    expectedNominalReturn += w * asset.expectedReturn;
    weightedFeeBps += w * asset.feeBps;
    liquid90DayPct += w * asset.liquidWithin90Days * 100;
    cashYieldPct += w * asset.yieldRate * 100;
    inflationHedgeScore += w * asset.inflationBeta;
    if (asset.bucket !== 'Public Core') {
      alternativesPct += w * 100;
    }
    if (asset.bucket === 'Hard Assets') {
      hardAssetsPct += w * 100;
    }
  });

  // Portfolio variance: w^T * Sigma * w
  const sigmaW = new Array<number>(ASSET_CLASSES.length).fill(0);
  for (let i = 0; i < ASSET_CLASSES.length; i++) {
    let rowSum = 0;
    for (let j = 0; j < ASSET_CLASSES.length; j++) {
      const covIJ =
        CORRELATION_MATRIX[i][j] * ASSET_CLASSES[i].volatility * ASSET_CLASSES[j].volatility;
      rowSum += covIJ * wVec[j];
    }
    sigmaW[i] = rowSum;
  }

  let variance = 0;
  for (let i = 0; i < ASSET_CLASSES.length; i++) {
    variance += wVec[i] * sigmaW[i];
  }
  const annualizedVolatility = Math.sqrt(Math.max(variance, 1e-8));

  const riskContributions = {} as Record<AssetClassId, number>;
  ASSET_CLASSES.forEach((asset, i) => {
    const rc = variance > 1e-8 ? ((wVec[i] * sigmaW[i]) / variance) * 100 : 0;
    riskContributions[asset.id] = Number(rc.toFixed(1));
  });

  const netReturnAfterFees = expectedNominalReturn - weightedFeeBps / 10000;
  const inflationDec = mandate.inflationAssumptionPct / 100;
  const riskFreeDec = mandate.riskFreeRatePct / 100;
  const expectedRealReturn = (1 + netReturnAfterFees) / (1 + inflationDec) - 1;
  const sharpeRatio =
    annualizedVolatility > 1e-6 ? (netReturnAfterFees - riskFreeDec) / annualizedVolatility : 0;

  return {
    totalWeight: Number(totalWeight.toFixed(1)),
    expectedNominalReturn,
    expectedRealReturn,
    netReturnAfterFees,
    annualizedVolatility,
    sharpeRatio,
    weightedFeeBps: Number(weightedFeeBps.toFixed(0)),
    liquid90DayPct: Number(liquid90DayPct.toFixed(1)),
    alternativesPct: Number(alternativesPct.toFixed(1)),
    hardAssetsPct: Number(hardAssetsPct.toFixed(1)),
    cashYieldPct: Number(cashYieldPct.toFixed(2)),
    inflationHedgeScore: Number(inflationHedgeScore.toFixed(2)),
    riskContributions,
  };
}

interface MacroScenarioDef {
  id: string;
  name: string;
  macroContext: string;
  shocks: Record<AssetClassId, number>;
}

const STRESS_SCENARIOS: MacroScenarioDef[] = [
  {
    id: 'energy_stagflation',
    name: 'Energy Shock + Stagflation',
    macroContext: 'Strait supply disruption pushes oil +55%, CPI +4.8%, rates +150 bps; equity-bond correlation turns +0.65.',
    shocks: {
      global_equities: -0.22,
      ig_bonds: -0.09,
      cash_tbills: 0.045,
      pe_buyout: -0.14,
      private_credit: 0.045,
      hedge_funds_macro: 0.14,
      energy_commodities: 0.34,
      gold_metals: 0.22,
      real_estate: -0.06,
      infrastructure: 0.05,
    },
  },
  {
    id: 'geopolitical_fragmentation',
    name: 'APAC Geopolitical & Tariff Shock',
    macroContext: 'Broad cross-border tariffs, semiconductor export curbs, USD surge, APAC shipping & trade contraction.',
    shocks: {
      global_equities: -0.18,
      ig_bonds: 0.01,
      cash_tbills: 0.042,
      pe_buyout: -0.12,
      private_credit: 0.02,
      hedge_funds_macro: 0.11,
      energy_commodities: 0.12,
      gold_metals: 0.18,
      real_estate: -0.11,
      infrastructure: -0.02,
    },
  },
  {
    id: 'sovereign_rates',
    name: 'Sovereign Fiscal Stress (Higher-for-Longer)',
    macroContext: 'Term premiums spike +180 bps on G7 fiscal deficits; long-duration assets reprice lower while floating credit holds.',
    shocks: {
      global_equities: -0.14,
      ig_bonds: -0.11,
      cash_tbills: 0.05,
      pe_buyout: -0.10,
      private_credit: 0.065,
      hedge_funds_macro: 0.08,
      energy_commodities: 0.06,
      gold_metals: 0.11,
      real_estate: -0.14,
      infrastructure: -0.04,
    },
  },
  {
    id: 'liquidity_crunch',
    name: 'Global Liquidity & Credit Freeze',
    macroContext: 'Systemic deleveraging event; public equities fall -32%, PE exits halt, capital calls accelerate.',
    shocks: {
      global_equities: -0.32,
      ig_bonds: 0.055,
      cash_tbills: 0.035,
      pe_buyout: -0.22,
      private_credit: -0.09,
      hedge_funds_macro: 0.09,
      energy_commodities: -0.20,
      gold_metals: 0.08,
      real_estate: -0.18,
      infrastructure: -0.09,
    },
  },
  {
    id: 'ai_productivity_boom',
    name: 'AI Productivity Surge & Disinflation',
    macroContext: 'Capital expenditure boom drives strong corporate EPS and PE exits; CPI cools to 2.0%, gold consolidates.',
    shocks: {
      global_equities: 0.24,
      ig_bonds: 0.06,
      cash_tbills: 0.035,
      pe_buyout: 0.28,
      private_credit: 0.095,
      hedge_funds_macro: 0.06,
      energy_commodities: 0.05,
      gold_metals: -0.05,
      real_estate: 0.10,
      infrastructure: 0.14,
    },
  },
];

export function runStressTests(
  weights: PortfolioWeights,
  mandate: Pick<ClientMandate, 'aumUsdM' | 'annualDistributionPct'>,
): StressScenarioResult[] {
  const totalWeight = ASSET_IDS.reduce((acc, id) => acc + Math.max(0, weights[id] || 0), 0) || 100;
  const annualDistributionUsdM = Math.max(0.1, (mandate.aumUsdM * mandate.annualDistributionPct) / 100);

  return STRESS_SCENARIOS.map((scenario) => {
    let portfolioReturn = 0;
    let postShockLiquidUsdM = 0;

    ASSET_CLASSES.forEach((asset) => {
      const w = Math.max(0, weights[asset.id] || 0) / totalWeight;
      const shock = scenario.shocks[asset.id];
      portfolioReturn += w * shock;
      const sleevePostShockUsdM = mandate.aumUsdM * w * (1 + shock);
      postShockLiquidUsdM += sleevePostShockUsdM * asset.liquidWithin90Days;
    });

    const benchmark6040Return =
      0.6 * scenario.shocks.global_equities +
      0.35 * scenario.shocks.ig_bonds +
      0.05 * scenario.shocks.cash_tbills;

    const outperformanceBps = Math.round((portfolioReturn - benchmark6040Return) * 10000);
    const dollarImpactUsdM = Number((mandate.aumUsdM * portfolioReturn).toFixed(1));
    const liquidityCoverageMonths = Math.round((postShockLiquidUsdM / annualDistributionUsdM) * 12);

    let status: 'Resilient' | 'Watch' | 'Vulnerable' = 'Resilient';
    if (portfolioReturn < -0.16 || liquidityCoverageMonths < 24) {
      status = 'Vulnerable';
    } else if (portfolioReturn < -0.08 || liquidityCoverageMonths < 48) {
      status = 'Watch';
    }

    return {
      id: scenario.id,
      name: scenario.name,
      macroContext: scenario.macroContext,
      portfolioReturn,
      benchmark6040Return,
      outperformanceBps,
      dollarImpactUsdM,
      liquidityCoverageMonths,
      status,
    };
  });
}

// Deterministic Mulberry32 PRNG so Monte Carlo results are reproducible & unit-testable
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function sampleStandardNormal(rng: () => number): number {
  const u1 = Math.max(1e-7, rng());
  const u2 = rng();
  return Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
}

function percentile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  const idx = (sorted.length - 1) * p;
  const lo = Math.floor(idx);
  const hi = Math.ceil(idx);
  if (lo === hi) return sorted[lo];
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (idx - lo);
}

export function runMonteCarloProjection(
  weights: PortfolioWeights,
  mandate: Pick<
    ClientMandate,
    'aumUsdM' | 'annualDistributionPct' | 'inflationAssumptionPct' | 'riskFreeRatePct' | 'horizonYears'
  >,
  structuredTaxDragBps: number,
  seed = 20270129,
  paths = 400,
): MonteCarloResult {
  const metrics = computePortfolioMetrics(weights, mandate);
  const years = Math.max(5, Math.min(40, Math.round(mandate.horizonYears || 30)));
  const startAum = Math.max(1, mandate.aumUsdM);
  const annualSpendRate = Math.max(0, mandate.annualDistributionPct) / 100;
  const inflation = Math.max(0, mandate.inflationAssumptionPct) / 100;

  const structuredRealMu =
    (1 + (metrics.netReturnAfterFees - structuredTaxDragBps / 10000)) / (1 + inflation) - 1;
  const unstructuredTaxDragBps = 195;
  const unstructuredRealMu =
    (1 + (metrics.netReturnAfterFees - unstructuredTaxDragBps / 10000)) / (1 + inflation) - 1;
  const sigma = metrics.annualizedVolatility;

  const rng = mulberry32(seed);
  const structuredByYear: number[][] = Array.from({ length: years + 1 }, () => []);
  const unstructuredByYear: number[][] = Array.from({ length: years + 1 }, () => []);

  for (let p = 0; p < paths; p++) {
    let wStruct = startAum;
    let wUnstruct = startAum;
    structuredByYear[0].push(wStruct);
    unstructuredByYear[0].push(wUnstruct);

    for (let y = 1; y <= years; y++) {
      const z = sampleStandardNormal(rng);
      const rStruct = Math.exp(structuredRealMu - 0.5 * sigma * sigma + sigma * z) - 1;
      const rUnstruct = Math.exp(unstructuredRealMu - 0.5 * sigma * sigma + sigma * z) - 1;

      // Smoothed real distribution rule (70% fixed real spend + 30% portfolio-linked spend)
      const spendStruct = startAum * annualSpendRate * 0.7 + wStruct * annualSpendRate * 0.3;
      const spendUnstruct = startAum * annualSpendRate * 0.7 + wUnstruct * annualSpendRate * 0.3;

      wStruct = Math.max(0, wStruct * (1 + rStruct) - spendStruct);
      wUnstruct = Math.max(0, wUnstruct * (1 + rUnstruct) - spendUnstruct);

      structuredByYear[y].push(wStruct);
      unstructuredByYear[y].push(wUnstruct);
    }
  }

  const points: MonteCarloYearPoint[] = [];
  for (let y = 0; y <= years; y++) {
    const sortedS = [...structuredByYear[y]].sort((a, b) => a - b);
    const sortedU = [...unstructuredByYear[y]].sort((a, b) => a - b);
    points.push({
      year: y,
      p10: Number(percentile(sortedS, 0.1).toFixed(1)),
      p25: Number(percentile(sortedS, 0.25).toFixed(1)),
      p50: Number(percentile(sortedS, 0.5).toFixed(1)),
      p75: Number(percentile(sortedS, 0.75).toFixed(1)),
      p90: Number(percentile(sortedS, 0.9).toFixed(1)),
      unstructuredP50: Number(percentile(sortedU, 0.5).toFixed(1)),
    });
  }

  const finalStruct = structuredByYear[years];
  const preservedCount = finalStruct.filter((val) => val >= startAum).length;
  const lastPoint = points[points.length - 1];

  return {
    points,
    preservationProbability: Number(((preservedCount / paths) * 100).toFixed(1)),
    medianEndingRealUsdM: lastPoint.p50,
    unstructuredMedianEndingUsdM: lastPoint.unstructuredP50,
    cumulativeTaxAlphaUsdM: Number((lastPoint.p50 - lastPoint.unstructuredP50).toFixed(1)),
    p10EndingRealUsdM: lastPoint.p10,
    p90EndingRealUsdM: lastPoint.p90,
  };
}

export type PeManagerQuartile = 'top' | 'median' | 'bottom';

// Takahashi-Alexander / Yale Private Markets Commitment Pacing & J-Curve Model
export function computePrivateMarketsPacing(
  aumUsdM: number,
  weights: PortfolioWeights,
  horizonYears = 10,
  managerQuartile: PeManagerQuartile = 'top',
  secondariesSharePct = 25,
): JCurveResult {
  const totalWeight = ASSET_IDS.reduce((acc, id) => acc + Math.max(0, weights[id] || 0), 0) || 100;
  const privatePct =
    ((weights.pe_buyout || 0) +
      (weights.private_credit || 0) * 0.75 +
      (weights.infrastructure || 0) * 0.8 +
      (weights.real_estate || 0) * 0.7) /
    totalWeight;

  const totalPrivateTargetUsdM = Number((aumUsdM * privatePct).toFixed(1));
  const annualCommitmentUsdM = Number(((totalPrivateTargetUsdM * 1.32) / 5).toFixed(1));

  // Secondaries front-load deployment and compress early J-curve fee drag
  const secFrac = Math.max(0, Math.min(0.6, secondariesSharePct / 100));
  const callSchedule = [
    0.22 + secFrac * 0.32,
    0.26,
    0.22 - secFrac * 0.08,
    0.17 - secFrac * 0.12,
    0.13 - secFrac * 0.12,
  ];
  const quartileAlpha = managerQuartile === 'top' ? 0.028 : managerQuartile === 'bottom' ? -0.042 : 0;
  const blendedGrowth = 0.095 + quartileAlpha;
  const bowFactor = 1.85 - secFrac * 0.55; // Secondaries accelerate DPI realization

  interface Vintage {
    commit: number;
    called: number;
    nav: number;
    distributed: number;
    age: number;
  }

  const vintages: Vintage[] = [];
  const points: JCurveYearPoint[] = [];
  let cumulativeNet = 0;
  let totalPaidIn = 0;
  let totalDist = 0;
  let peakFundingTrough = 0;
  let breakevenYear: number | null = null;

  for (let year = 1; year <= horizonYears; year++) {
    // Commit every year for steady-state pacing (Years 1-5 ramp, Years 6-10 steady replenishment)
    const yearCommit = year <= 5 ? annualCommitmentUsdM : annualCommitmentUsdM * 0.78;
    vintages.push({ commit: yearCommit, called: 0, nav: 0, distributed: 0, age: 0 });

    let yearCalls = 0;
    let yearDist = 0;
    let yearNav = 0;

    for (const v of vintages) {
      v.age += 1;
      const callFrac = v.age <= callSchedule.length ? callSchedule[v.age - 1] : 0;
      const callAmt = v.commit * callFrac;
      v.called += callAmt;
      yearCalls += callAmt;

      // Apply J-curve fee drag in Years 1-2 (mitigated by secondaries discount)
      const secMitigation = 1 - secFrac * 0.9;
      const feeDrag =
        v.age === 1 ? -0.045 * secMitigation : v.age === 2 ? -0.02 * secMitigation : 0;
      const grownNav = (v.nav + callAmt) * (1 + blendedGrowth + feeDrag);

      // Distribution yield accelerates with age (bow curve, faster for credit/secondaries)
      const life = 9;
      const distRate =
        v.age >= 2
          ? Math.min(0.48, Math.pow(Math.min(v.age, life) / life, bowFactor) * (0.42 + secFrac * 0.14))
          : 0.03 + secFrac * 0.08;
      const distAmt = grownNav * distRate;

      v.nav = Math.max(0, grownNav - distAmt);
      v.distributed += distAmt;
      yearDist += distAmt;
      yearNav += v.nav;
    }

    totalPaidIn += yearCalls;
    totalDist += yearDist;
    const netCashFlow = yearDist - yearCalls;
    cumulativeNet += netCashFlow;
    if (cumulativeNet < peakFundingTrough) {
      peakFundingTrough = cumulativeNet;
    }
    if (year >= 3 && netCashFlow >= 0 && breakevenYear === null) {
      breakevenYear = year;
    }

    const dpi = totalPaidIn > 0.01 ? totalDist / totalPaidIn : 0;
    const tvpi = totalPaidIn > 0.01 ? (totalDist + yearNav) / totalPaidIn : 0;

    points.push({
      year,
      capitalCallsUsdM: Number(yearCalls.toFixed(1)),
      distributionsUsdM: Number(yearDist.toFixed(1)),
      netCashFlowUsdM: Number(netCashFlow.toFixed(1)),
      cumulativeNetUsdM: Number(cumulativeNet.toFixed(1)),
      privateNavUsdM: Number(yearNav.toFixed(1)),
      dpi: Number(dpi.toFixed(2)),
      tvpi: Number(tvpi.toFixed(2)),
    });
  }

  const last = points[points.length - 1];
  return {
    points,
    totalPrivateTargetUsdM,
    annualCommitmentUsdM,
    peakFundingTroughUsdM: Number(peakFundingTrough.toFixed(1)),
    breakevenYear,
    year10Dpi: last ? last.dpi : 0,
    year10Tvpi: last ? last.tvpi : 0,
  };
}
