import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computePortfolioMetrics,
  computePrivateMarketsPacing,
  normalizeWeights,
  runMonteCarloProjection,
  runStressTests,
} from './quantModels';
import { PORTFOLIO_PRESETS } from '../data/foahk2027';

const baseMandate = {
  aumUsdM: 250,
  annualDistributionPct: 3.5,
  inflationAssumptionPct: 3.0,
  riskFreeRatePct: 4.0,
  horizonYears: 30,
};

test('normalizeWeights always sums to 100%', () => {
  const raw = { ...PORTFOLIO_PRESETS.foahk_endowment.weights, pe_buyout: 40 };
  const normalized = normalizeWeights(raw);
  const sum = Object.values(normalized).reduce((a, b) => a + b, 0);
  assert.ok(Math.abs(sum - 100) < 0.2, `Expected sum near 100, got ${sum}`);
});

test('FOAHK 2027 Endowment Alts achieves higher Sharpe & inflation hedge than 60/40', () => {
  const endowment = computePortfolioMetrics(PORTFOLIO_PRESETS.foahk_endowment.weights, baseMandate);
  const classic = computePortfolioMetrics(PORTFOLIO_PRESETS.classic_60_40.weights, baseMandate);

  assert.equal(endowment.totalWeight, 100);
  assert.ok(endowment.sharpeRatio > classic.sharpeRatio, 'Endowment Sharpe should beat 60/40');
  assert.ok(
    endowment.inflationHedgeScore > classic.inflationHedgeScore,
    'Endowment inflation hedge score should exceed 60/40',
  );
  assert.ok(endowment.alternativesPct > 60, 'Endowment alts share should exceed 60%');
});

test('Stagflation Fortress outperforms 60/40 under Energy Shock + Stagflation', () => {
  const results = runStressTests(PORTFOLIO_PRESETS.stagflation_fortress.weights, baseMandate);
  const stagflation = results.find((s) => s.id === 'energy_stagflation');
  assert.ok(stagflation, 'Energy stagflation scenario must exist');
  assert.ok(
    stagflation.outperformanceBps > 500,
    `Expected > 500 bps outperformance in stagflation, got ${stagflation.outperformanceBps}`,
  );
  assert.ok(stagflation.liquidityCoverageMonths >= 36, 'Liquidity coverage should be >= 36 months');
});

test('Monte Carlo projection is deterministic and generates positive HK FIHV tax alpha', () => {
  const runA = runMonteCarloProjection(PORTFOLIO_PRESETS.foahk_endowment.weights, baseMandate, 35);
  const runB = runMonteCarloProjection(PORTFOLIO_PRESETS.foahk_endowment.weights, baseMandate, 35);

  assert.equal(runA.medianEndingRealUsdM, runB.medianEndingRealUsdM);
  assert.equal(runA.preservationProbability, runB.preservationProbability);
  assert.ok(runA.cumulativeTaxAlphaUsdM > 20, `Expected meaningful 30yr tax alpha, got ${runA.cumulativeTaxAlphaUsdM}`);
  assert.ok(runA.p90EndingRealUsdM > runA.medianEndingRealUsdM);
  assert.equal(runA.points.length, 31);
});

test('Private Markets J-Curve pacing tracks capital calls, distributions, and TVPI > 1.3x', () => {
  const pacing = computePrivateMarketsPacing(250, PORTFOLIO_PRESETS.foahk_endowment.weights, 10);
  assert.equal(pacing.points.length, 10);
  assert.ok(pacing.totalPrivateTargetUsdM > 80);
  assert.ok(pacing.peakFundingTroughUsdM < 0, 'J-curve should show initial net funding trough');
  assert.ok(pacing.year10Tvpi > 1.3, `Expected Year 10 TVPI > 1.3x, got ${pacing.year10Tvpi}`);
  assert.ok(pacing.year10Dpi > 0.5, `Expected Year 10 DPI > 0.5x, got ${pacing.year10Dpi}`);
});
