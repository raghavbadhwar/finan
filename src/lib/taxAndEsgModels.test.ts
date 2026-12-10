import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeCrossBorderTaxComparison,
  computeEsgPortfolioMetrics,
  computeTotalBalanceSheetRisk,
  DEFAULT_ESG_CONFIG,
  DEFAULT_TAX_PROFILE,
} from './taxAndEsgModels';
import { DEFAULT_GOVERNANCE, PORTFOLIO_PRESETS } from '../data/foahk2027';

const baseMandate = {
  aumUsdM: 250,
  operatingBusinessUsdM: 180,
  operatingSector: 'APAC Maritime Logistics & Commercial Property',
  annualDistributionPct: 3.5,
  horizonYears: 30,
};

test('Dual-Hub HK FIHV + SG 13U materially outperforms Unstructured Baseline over 30 years', () => {
  const results = computeCrossBorderTaxComparison(baseMandate, DEFAULT_TAX_PROFILE, DEFAULT_GOVERNANCE);
  assert.equal(results.length, 5);

  const dualHub = results.find((r) => r.id === 'dual_hub_hk_sg');
  const hkFihv = results.find((r) => r.id === 'hk_fihv_trust');
  const offshoreOnly = results.find((r) => r.id === 'offshore_trust_only');
  const unstructured = results.find((r) => r.id === 'unstructured_taxable');

  assert.ok(dualHub && hkFihv && offshoreOnly && unstructured);
  assert.ok(dualHub.total30YrTaxSavedUsdM > 80, `Expected >$80M tax saved, got $${dualHub.total30YrTaxSavedUsdM}M`);
  assert.ok(hkFihv.ending30YrNetWealthUsdM > offshoreOnly.ending30YrNetWealthUsdM);
  assert.ok(unstructured.totalEstateTaxLeakageUsdM > dualHub.totalEstateTaxLeakageUsdM * 4);
  assert.equal(unstructured.total30YrTaxSavedUsdM, 0);
});

test('HK FIHV flags High compliance risk when statutory substance falls below HK$240M / 2 staff', () => {
  const breachedGov = { ...DEFAULT_GOVERNANCE, hkLocalStaffCount: 1 };
  const results = computeCrossBorderTaxComparison(baseMandate, DEFAULT_TAX_PROFILE, breachedGov);
  const hk = results.find((r) => r.id === 'hk_fihv_trust');
  assert.ok(hk);
  assert.equal(hk.complianceRisk, 'High');
});

test('ESG impact tilts materially raise composite ESG score and slash WACI carbon intensity', () => {
  const allOff = {
    peClimateTransitionTilt: false,
    privateCreditSustainabilityLinked: false,
    energyCleanTransitionTilt: false,
    realEstateGreenCertified: false,
    infraRenewablesFocus: false,
    excludeFossilThermalCoal: false,
  };
  const tilted = computeEsgPortfolioMetrics(PORTFOLIO_PRESETS.foahk_endowment.weights, DEFAULT_ESG_CONFIG);
  const untitled = computeEsgPortfolioMetrics(PORTFOLIO_PRESETS.foahk_endowment.weights, allOff);

  assert.ok(
    tilted.overallScore > untitled.overallScore + 7,
    `Tilts should boost ESG score > 7 pts (tilted=${tilted.overallScore}, base=${untitled.overallScore})`,
  );
  assert.ok(tilted.portfolioWaci < untitled.portfolioWaci, 'Tilts should lower portfolio WACI');
  assert.ok(tilted.waciReductionPct > 0, 'Tilted portfolio should beat 60/40 carbon intensity');
  assert.ok(tilted.privateMarketsEdciCoveragePct > 85, 'ILPA/EDCI coverage should exceed 85%');
});

test('Total balance sheet risk analyzer captures operating business concentration + real estate overlap', () => {
  const analysis = computeTotalBalanceSheetRisk(baseMandate, PORTFOLIO_PRESETS.foahk_endowment.weights);
  assert.equal(analysis.totalNetWorthM, 430);
  assert.ok(analysis.operatingSharePct > 40);
  assert.ok(analysis.reOverlapM > 0, 'Should flag property overlap for Commercial Property operating firm');
  assert.ok(analysis.uncorrelatedBallastPct > 10);
});
