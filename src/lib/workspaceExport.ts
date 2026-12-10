import { HUB_ARCHITECTURES } from '../data/foahk2027';
import {
  ASSET_CLASSES,
  computePortfolioMetrics,
  computePrivateMarketsPacing,
  runMonteCarloProjection,
  runStressTests,
} from './quantModels';
import {
  computeCrossBorderTaxComparison,
  computeEsgPortfolioMetrics,
  computeTotalBalanceSheetRisk,
} from './taxAndEsgModels';
import type { WorkspaceState } from '../types/case';

export function buildWorkspaceSummaryText(state: WorkspaceState): string {
  const { mandate, weights, governance, taxProfile, esgConfig, slides } = state;
  const hub = HUB_ARCHITECTURES[governance.architectureId];
  const metrics = computePortfolioMetrics(weights, mandate);
  const stress = runStressTests(weights, mandate);
  const mc = runMonteCarloProjection(weights, mandate, hub.effectiveTaxDragBps);
  const pacing = computePrivateMarketsPacing(mandate.aumUsdM, weights, 10);
  const taxComparison = computeCrossBorderTaxComparison(mandate, taxProfile, governance);
  const esg = computeEsgPortfolioMetrics(weights, esgConfig);
  const balanceSheet = computeTotalBalanceSheetRisk(mandate, weights);

  const allocLines = ASSET_CLASSES.map(
    (a) => `- ${a.name}: ${weights[a.id] ?? 0}% (Risk Contrib: ${metrics.riskContributions[a.id]}%)`,
  ).join('\n');

  const stressLines = stress
    .map(
      (s) =>
        `- ${s.name}: Portfolio ${(s.portfolioReturn * 100).toFixed(1)}% vs 60/40 ${(s.benchmark6040Return * 100).toFixed(1)}% (${s.outperformanceBps >= 0 ? '+' : ''}${s.outperformanceBps} bps, Liquidity Coverage: ${s.liquidityCoverageMonths} months)`,
    )
    .join('\n');

  const taxLines = taxComparison
    .map(
      (t) =>
        `- ${t.shortName}: Tax Drag ${t.annualTaxDragBps} bps | G1->G2+G2->G3 Estate Tax -$${t.totalEstateTaxLeakageUsdM}M | Yr-${mandate.horizonYears} Net Wealth $${t.ending30YrNetWealthUsdM}M (Tax Saved vs Baseline: +$${t.total30YrTaxSavedUsdM}M, Audit Risk: ${t.complianceRisk})`,
    )
    .join('\n');

  const completedClauses = governance.clauses.filter((c) => c.completed).length;
  const totalDeckMin = slides.reduce((acc, s) => acc + s.speakerMinutes, 0);

  return [
    `# FOAHK 2027 Case Architecture: ${mandate.familyName}`,
    `## 1. Client Mandate & Total Balance Sheet`,
    `- Liquid Investable AUM: $${mandate.aumUsdM}M | Operating Business Equity: $${mandate.operatingBusinessUsdM}M (${mandate.operatingSector}) | Total Net Worth: $${balanceSheet.totalNetWorthM}M`,
    `- Operating + Correlated Overlap: ${balanceSheet.correlatedConcentrationPct}% | Uncorrelated Ballast: ${balanceSheet.uncorrelatedBallastPct}% (${balanceSheet.diversificationVerdict})`,
    `- Annual Real Distribution: ${mandate.annualDistributionPct}% ($${((mandate.aumUsdM * mandate.annualDistributionPct) / 100).toFixed(2)}M/yr) | Inflation: ${mandate.inflationAssumptionPct}% | Horizon: ${mandate.horizonYears} yrs`,
    `- Tax Jurisdictions & Family: ${mandate.taxJurisdiction} | ${mandate.generationsInvolved} Generations, ${mandate.familyMembersCount} Members`,
    `- Objectives: ${mandate.primaryObjectives.join(' | ')}`,
    `- Constraints: ${mandate.keyConstraints.join(' | ')}`,
    ``,
    `## 2. Portfolio Construction, Quantitative & ESG Metrics`,
    `- Net Expected Return (after ${metrics.weightedFeeBps} bps fees): ${(metrics.netReturnAfterFees * 100).toFixed(2)}% | Real Return: ${(metrics.expectedRealReturn * 100).toFixed(2)}%`,
    `- Annualized Volatility: ${(metrics.annualizedVolatility * 100).toFixed(2)}% | Sharpe Ratio: ${metrics.sharpeRatio.toFixed(2)}`,
    `- Alternatives Share: ${metrics.alternativesPct}% | Hard Assets Share: ${metrics.hardAssetsPct}% | Liquid <=90d: ${metrics.liquid90DayPct}% | Cash Yield: ${metrics.cashYieldPct}%`,
    `- ESG & Sustainability: Composite ${esg.overallScore}/100 (E:${esg.envScore} S:${esg.socScore} G:${esg.govScore}) | WACI ${esg.portfolioWaci} vs 60/40 ${esg.benchmark6040Waci} (${esg.waciReductionPct >= 0 ? '-' : '+'}${Math.abs(esg.waciReductionPct)}%) | Green Taxonomy ${esg.greenTaxonomyAlignmentPct}% | SFDR Art 8/9 ${esg.article8And9SharePct}% | Private Markets EDCI Coverage ${esg.privateMarketsEdciCoveragePct}%`,
    allocLines,
    ``,
    `## 3. Macro & Geopolitical Stress Tests (2027 Scenarios)`,
    stressLines,
    ``,
    `## 4. 30-Year Monte Carlo & Private Markets Pacing`,
    `- Capital Preservation Probability (Year ${mandate.horizonYears} Real Wealth >= Start): ${mc.preservationProbability}%`,
    `- Structured Median Ending Real Wealth: $${mc.medianEndingRealUsdM}M vs Unstructured Taxable: $${mc.unstructuredMedianEndingUsdM}M (30-Yr Tax Alpha: +$${mc.cumulativeTaxAlphaUsdM}M)`,
    `- Private Markets Pacing: Target $${pacing.totalPrivateTargetUsdM}M | Annual Commitment $${pacing.annualCommitmentUsdM}M | Peak Funding Trough $${pacing.peakFundingTroughUsdM}M | Yr-10 DPI ${pacing.year10Dpi}x / TVPI ${pacing.year10Tvpi}x`,
    ``,
    `## 5. Cross-Border Intergenerational Tax Comparison (Heirs: HK ${taxProfile.hkHeirSharePct}% / SG ${taxProfile.sgHeirSharePct}% / US ${taxProfile.usHeirSharePct}% / UK ${taxProfile.ukHeirSharePct}%)`,
    `- Selected Hub Architecture: ${hub.name} (${hub.jurisdiction}) | Trustee: ${governance.trusteeModel} | HK FIHV Assets: HK$${governance.fihvQualifyingAssetsHkdM}M | HK Staff: ${governance.hkLocalStaffCount} | HK Opex: HK$${governance.hkLocalOpexHkdM}M`,
    taxLines,
    `- Governance Clauses Implemented (${completedClauses}/${governance.clauses.length}): ${governance.clauses
      .filter((c) => c.completed)
      .map((c) => c.title)
      .join('; ')}`,
    ``,
    `## 6. 15-Minute Executive Pitch Deck (${slides.length} slides, ${totalDeckMin.toFixed(2)} min)`,
    slides.map((s) => `Slide ${s.number} [${s.round}, ${s.speakerMinutes}m]: ${s.actionTitle}`).join('\n'),
  ].join('\n');
}

export function exportDeckAsPrintableHtml(state: WorkspaceState): string {
  const { mandate, slides } = state;
  const slideCards = slides
    .map(
      (s) => `
    <section class="slide">
      <div class="meta">Slide ${String(s.number).padStart(2, '0')} &middot; ${s.section} &middot; ${s.round} &middot; ${s.speakerMinutes} min</div>
      <h2>${escapeHtml(s.actionTitle)}</h2>
      <ul>
        ${s.keyTakeaways.map((t) => `<li>${escapeHtml(t)}</li>`).join('')}
      </ul>
      <div class="exhibit"><strong>Recommended Exhibit:</strong> ${escapeHtml(s.exhibitType)}</div>
      <div class="notes"><strong>Speaker Notes:</strong> ${escapeHtml(s.speakerNotes)}</div>
    </section>`,
    )
    .join('\n');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>FOAHK 2027 Pitch Deck — ${escapeHtml(mandate.familyName)}</title>
  <style>
    body { font-family: Georgia, serif; background: #f8f9fa; color: #0f172a; margin: 0; padding: 32px; }
    .header { max-width: 960px; margin: 0 auto 28px; border-bottom: 2px solid #0b2545; padding-bottom: 16px; }
    .header h1 { margin: 0 0 6px; font-size: 28px; color: #0b2545; }
    .header p { margin: 0; font-family: -apple-system, sans-serif; color: #475569; font-size: 14px; }
    .slide { max-width: 960px; margin: 0 auto 24px; background: #fff; border: 1px solid #d9e0e8; padding: 28px 32px; page-break-after: always; }
    .meta { font-family: monospace; font-size: 12px; color: #9a6b2f; margin-bottom: 10px; }
    h2 { margin: 0 0 14px; font-size: 22px; line-height: 1.25; color: #0b2545; }
    ul { font-family: -apple-system, sans-serif; font-size: 14px; line-height: 1.6; padding-left: 20px; }
    li { margin-bottom: 8px; }
    .exhibit, .notes { font-family: -apple-system, sans-serif; font-size: 13px; margin-top: 14px; padding-top: 10px; border-top: 1px solid #eef2f6; color: #334155; }
  </style>
</head>
<body>
  <div class="header">
    <h1>FOAHK 2027 Case Competition — ${escapeHtml(mandate.familyName)}</h1>
    <p>Resilient Wealth Architecture: Investment Strategy &amp; Intergenerational Succession &middot; AUM $${mandate.aumUsdM}M</p>
  </div>
  ${slideCards}
</body>
</html>`;
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function triggerDownload(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
