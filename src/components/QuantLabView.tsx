import { useMemo, useState } from 'react';
import { HUB_ARCHITECTURES, PORTFOLIO_PRESETS } from '../data/foahk2027';
import {
  ASSET_CLASSES,
  computePortfolioMetrics,
  computePrivateMarketsPacing,
  normalizeWeights,
  runMonteCarloProjection,
  runStressTests,
  type PeManagerQuartile,
} from '../lib/quantModels';
import { computeEsgPortfolioMetrics, computeTotalBalanceSheetRisk } from '../lib/taxAndEsgModels';
import type {
  AssetClassId,
  ClientMandate,
  EsgMandateConfig,
  GovernanceState,
  PortfolioWeights,
} from '../types/case';
import { JCurveChart, MonteCarloFanChart, StressComparisonChart } from './QuantCharts';
import { EsgImpactPanel } from './EsgImpactPanel';

interface QuantLabViewProps {
  mandate: ClientMandate;
  weights: PortfolioWeights;
  governance: GovernanceState;
  esgConfig: EsgMandateConfig;
  onUpdateWeights: (next: PortfolioWeights) => void;
  onUpdateEsgConfig: (next: EsgMandateConfig) => void;
}

type EngineTab = 'stress' | 'montecarlo' | 'jcurve' | 'esg';

export function QuantLabView({
  mandate,
  weights,
  governance,
  esgConfig,
  onUpdateWeights,
  onUpdateEsgConfig,
}: QuantLabViewProps) {
  const [activeEngine, setActiveEngine] = useState<EngineTab>('stress');
  const [peQuartile, setPeQuartile] = useState<PeManagerQuartile>('top');
  const [secondariesPct, setSecondariesPct] = useState<number>(25);

  const hub = HUB_ARCHITECTURES[governance.architectureId];
  const metrics = useMemo(() => computePortfolioMetrics(weights, mandate), [weights, mandate]);
  const stressResults = useMemo(() => runStressTests(weights, mandate), [weights, mandate]);
  const monteCarlo = useMemo(
    () => runMonteCarloProjection(weights, mandate, hub.effectiveTaxDragBps),
    [weights, mandate, hub.effectiveTaxDragBps],
  );
  const jCurve = useMemo(
    () => computePrivateMarketsPacing(mandate.aumUsdM, weights, 10, peQuartile, secondariesPct),
    [mandate.aumUsdM, weights, peQuartile, secondariesPct],
  );
  const esgSummary = useMemo(
    () => computeEsgPortfolioMetrics(weights, esgConfig),
    [weights, esgConfig],
  );
  const totalBalanceSheet = useMemo(
    () => computeTotalBalanceSheetRisk(mandate, weights),
    [mandate, weights],
  );

  const isWeightSumValid = Math.abs(metrics.totalWeight - 100) <= 0.2;

  function handleWeightChange(id: AssetClassId, value: number) {
    const clamped = Math.max(0, Math.min(100, Number.isFinite(value) ? value : 0));
    onUpdateWeights({ ...weights, [id]: clamped });
  }

  return (
    <div className="space-y-6">
      {/* Header & Strategy Preset Selector */}
      <section className="bg-white border border-slate-200 p-6">
        <div className="space-y-4 pb-5 border-b border-slate-200">
          <div>
            <h1 className="text-2xl font-semibold text-[#0B2545]">
              Quantitative Portfolio &amp; Risk Lab
            </h1>
            <p className="text-xs text-slate-600 mt-1 max-w-3xl">
              Deterministic 10×10 covariance engine, 2027 energy/geopolitical stress scenarios, 30-year
              Monte Carlo wealth projection ({hub.name}), and Takahashi-Alexander J-curve pacing.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {Object.entries(PORTFOLIO_PRESETS).map(([key, preset]) => {
              const isPresetActive = ASSET_CLASSES.every(
                (a) => Math.abs((weights[a.id] || 0) - (preset.weights[a.id] || 0)) < 0.1,
              );
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => onUpdateWeights({ ...preset.weights })}
                  className={`px-3.5 py-1.5 text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isPresetActive
                      ? 'border-[#0B2545] bg-[#0B2545] text-white'
                      : 'border-slate-300 bg-white text-slate-700 hover:border-[#0B2545] hover:text-[#0B2545]'
                  }`}
                >
                  {preset.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Institutional KPI Strip */}
        <div className="grid grid-cols-2 md:grid-cols-5 divide-y md:divide-y-0 md:divide-x divide-slate-200 pt-5">
          <div className="pr-4 pb-3 md:pb-0">
            <p className="text-xs text-slate-500">Net Expected Return</p>
            <p className="text-2xl font-semibold font-mono tabular-nums text-[#0B2545] mt-1">
              {(metrics.netReturnAfterFees * 100).toFixed(2)}%
            </p>
            <p className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
              Real: {(metrics.expectedRealReturn * 100).toFixed(2)}% · Fees {metrics.weightedFeeBps} bps
            </p>
          </div>

          <div className="md:px-4 pb-3 md:pb-0">
            <p className="text-xs text-slate-500">Volatility / Sharpe</p>
            <p className="text-2xl font-semibold font-mono tabular-nums text-[#0B2545] mt-1">
              {metrics.sharpeRatio.toFixed(2)}
            </p>
            <p className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
              Annual Vol {(metrics.annualizedVolatility * 100).toFixed(2)}%
            </p>
          </div>

          <div className="md:px-4 pt-3 md:pt-0">
            <p className="text-xs text-slate-500">Alternatives / Hard Assets</p>
            <p className="text-2xl font-semibold font-mono tabular-nums text-[#0B2545] mt-1">
              {metrics.alternativesPct.toFixed(0)}%
            </p>
            <p className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
              Hard Assets {metrics.hardAssetsPct.toFixed(0)}% · Infl. Beta {metrics.inflationHedgeScore}
            </p>
          </div>

          <div className="md:px-4 pt-3 md:pt-0">
            <p className="text-xs text-slate-500">90-Day Liquidity / Yield</p>
            <p className="text-2xl font-semibold font-mono tabular-nums text-[#0B2545] mt-1">
              {metrics.liquid90DayPct.toFixed(0)}%
            </p>
            <p className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
              Cash Yield {metrics.cashYieldPct.toFixed(2)}% vs {mandate.annualDistributionPct}% spend
            </p>
          </div>

          <div className="md:pl-4 pt-3 md:pt-0">
            <p className="text-xs text-slate-500">30-Yr Preservation / ESG</p>
            <p className="text-2xl font-semibold font-mono tabular-nums text-emerald-700 mt-1">
              {monteCarlo.preservationProbability.toFixed(0)}%
            </p>
            <p className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
              ESG {esgSummary.overallScore} · Tax +${monteCarlo.cumulativeTaxAlphaUsdM}M
            </p>
          </div>
        </div>

        {/* Total Balance Sheet Concentration Strip (Liquid + Operating Business) */}
        <div className="mt-5 pt-4 border-t border-slate-200 flex flex-col md:flex-row md:items-center md:justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono tabular-nums text-slate-700">
            <span>
              Total Family Net Worth: <strong className="text-[#0B2545]">${totalBalanceSheet.totalNetWorthM}M</strong>
            </span>
            <span>
              Operating + Correlated Overlap:{' '}
              <strong className={totalBalanceSheet.correlatedConcentrationPct > 55 ? 'text-amber-700' : 'text-slate-900'}>
                {totalBalanceSheet.correlatedConcentrationPct}%
              </strong>
            </span>
            <span>
              Uncorrelated Macro/Gold/Cash Ballast:{' '}
              <strong className="text-emerald-700">{totalBalanceSheet.uncorrelatedBallastPct}%</strong>
            </span>
          </div>
          <span className="text-slate-600 font-medium">{totalBalanceSheet.diversificationVerdict}</span>
        </div>
      </section>

      {/* 10-Asset Allocation Matrix */}
      <section className="bg-white border border-slate-200 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-lg font-semibold text-[#0B2545]">
              10-Sleeve Strategic Asset Allocation &amp; Risk Attribution
            </h2>
            <p className="text-xs text-slate-500">
              Adjust capital weights to optimize Sharpe ratio, Euler risk contribution, and stagflation defense.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span
              className={`text-xs font-mono tabular-nums font-semibold ${
                isWeightSumValid ? 'text-emerald-700' : 'text-amber-700'
              }`}
            >
              Total Allocation: {metrics.totalWeight.toFixed(1)}%
            </span>
            {!isWeightSumValid && (
              <button
                type="button"
                onClick={() => onUpdateWeights(normalizeWeights(weights))}
                className="px-3 py-1.5 text-xs font-semibold bg-[#0B2545] text-white hover:bg-[#133863] transition-colors whitespace-nowrap cursor-pointer"
              >
                Normalize to 100%
              </button>
            )}
          </div>
        </div>

        {/* Stacked Allocation Visual Bar */}
        <div className="h-3 w-full flex overflow-hidden bg-slate-100 mb-5">
          {ASSET_CLASSES.map((asset) => {
            const pct = metrics.totalWeight > 0 ? ((weights[asset.id] || 0) / metrics.totalWeight) * 100 : 0;
            if (pct <= 0) return null;
            return (
              <div
                key={asset.id}
                style={{ width: `${pct}%`, backgroundColor: asset.color }}
                title={`${asset.name}: ${weights[asset.id]}%`}
              />
            );
          })}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] font-semibold text-slate-500">
                <th className="py-2.5 pr-4">Asset Class / Bucket</th>
                <th className="py-2.5 px-3 text-right">Weight (%)</th>
                <th className="py-2.5 px-3 w-40">Adjust</th>
                <th className="py-2.5 px-3 text-right">Capital ($M)</th>
                <th className="py-2.5 px-3 text-right">CMA Ret</th>
                <th className="py-2.5 px-3 text-right">Vol</th>
                <th className="py-2.5 px-3 text-right">Risk Contrib</th>
                <th className="py-2.5 pl-3 text-right">Yield</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {ASSET_CLASSES.map((asset) => {
                const w = weights[asset.id] || 0;
                const capitalM = ((mandate.aumUsdM * w) / Math.max(1, metrics.totalWeight)).toFixed(1);
                return (
                  <tr key={asset.id} className="hover:bg-slate-50">
                    <td className="py-2.5 pr-4">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2.5 h-2.5 shrink-0"
                          style={{ backgroundColor: asset.color }}
                          aria-hidden="true"
                        />
                        <div>
                          <span className="font-medium text-slate-900">{asset.name}</span>
                          <span className="text-slate-400 ml-2">· {asset.bucket}</span>
                        </div>
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <input
                        aria-label={`${asset.name} weight percentage`}
                        type="number"
                        min={0}
                        max={100}
                        step={1}
                        value={w}
                        onChange={(e) => handleWeightChange(asset.id, Number(e.target.value))}
                        className="w-16 px-2 py-1 text-right font-mono tabular-nums border border-slate-300 bg-white focus:outline-none focus:border-[#0B2545]"
                      />
                    </td>
                    <td className="py-2.5 px-3">
                      <input
                        aria-label={`${asset.name} weight slider`}
                        type="range"
                        min={0}
                        max={60}
                        step={1}
                        value={Math.min(60, w)}
                        onChange={(e) => handleWeightChange(asset.id, Number(e.target.value))}
                        className="w-full accent-[#0B2545] cursor-pointer"
                      />
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700">
                      ${capitalM}M
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700">
                      {(asset.expectedReturn * 100).toFixed(1)}%
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-500">
                      {(asset.volatility * 100).toFixed(1)}%
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums font-medium text-slate-900">
                      {metrics.riskContributions[asset.id]}%
                    </td>
                    <td className="py-2.5 pl-3 text-right font-mono tabular-nums text-slate-600">
                      {(asset.yieldRate * 100).toFixed(1)}%
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Tabbed Deep Quantitative Models */}
      <section className="bg-white border border-slate-200 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200 mb-6">
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeEngine === 'stress'}
              onClick={() => setActiveEngine('stress')}
              className={`px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                activeEngine === 'stress'
                  ? 'bg-white text-[#0B2545] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              2027 Macro &amp; Geopolitical Stress Tests
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeEngine === 'montecarlo'}
              onClick={() => setActiveEngine('montecarlo')}
              className={`px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                activeEngine === 'montecarlo'
                  ? 'bg-white text-[#0B2545] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              30-Year Monte Carlo &amp; Tax Alpha
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeEngine === 'jcurve'}
              onClick={() => setActiveEngine('jcurve')}
              className={`px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                activeEngine === 'jcurve'
                  ? 'bg-white text-[#0B2545] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Private Markets J-Curve &amp; Pacing
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeEngine === 'esg'}
              onClick={() => setActiveEngine('esg')}
              className={`px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                activeEngine === 'esg'
                  ? 'bg-white text-[#0B2545] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              ESG &amp; Impact Scoring
            </button>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-500">
            Active Tax Regime: {hub.effectiveTaxDragBps} bps/yr · Spend {mandate.annualDistributionPct}%
          </span>
        </div>

        {activeEngine === 'stress' && (
          <div className="space-y-6">
            <StressComparisonChart results={stressResults} />
            <div className="overflow-x-auto pt-4 border-t border-slate-200">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 font-semibold">
                    <th className="py-2 pr-4">Scenario</th>
                    <th className="py-2 px-3 text-right">Portfolio</th>
                    <th className="py-2 px-3 text-right">60/40 Bench</th>
                    <th className="py-2 px-3 text-right">Dollar Impact</th>
                    <th className="py-2 px-3 text-right">Post-Shock Liquidity</th>
                    <th className="py-2 pl-3 text-right">Assessment</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                  {stressResults.map((s) => (
                    <tr key={s.id}>
                      <td className="py-2.5 pr-4 font-sans font-medium text-slate-900">{s.name}</td>
                      <td
                        className={`py-2.5 px-3 text-right font-semibold ${
                          s.portfolioReturn >= 0 ? 'text-emerald-700' : 'text-red-700'
                        }`}
                      >
                        {s.portfolioReturn >= 0 ? '+' : ''}
                        {(s.portfolioReturn * 100).toFixed(1)}%
                      </td>
                      <td className="py-2.5 px-3 text-right text-slate-600">
                        {s.benchmark6040Return >= 0 ? '+' : ''}
                        {(s.benchmark6040Return * 100).toFixed(1)}%
                      </td>
                      <td className="py-2.5 px-3 text-right text-slate-700">
                        {s.dollarImpactUsdM < 0
                          ? `-$${Math.abs(s.dollarImpactUsdM).toFixed(1)}M`
                          : `+$${s.dollarImpactUsdM.toFixed(1)}M`}
                      </td>
                      <td className="py-2.5 px-3 text-right text-slate-700">
                        {s.liquidityCoverageMonths} months
                      </td>
                      <td
                        className={`py-2.5 pl-3 text-right font-sans font-semibold ${
                          s.status === 'Resilient'
                            ? 'text-emerald-700'
                            : s.status === 'Watch'
                              ? 'text-amber-700'
                              : 'text-red-700'
                        }`}
                      >
                        {s.status}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeEngine === 'montecarlo' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pb-4 border-b border-slate-200">
              <div>
                <p className="text-xs text-slate-500">Structured Yr-{mandate.horizonYears} Median (Real)</p>
                <p className="text-xl font-semibold font-mono tabular-nums text-[#0B2545] mt-1">
                  ${monteCarlo.medianEndingRealUsdM}M
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Unstructured Taxable Median</p>
                <p className="text-xl font-semibold font-mono tabular-nums text-[#9A6B2F] mt-1">
                  ${monteCarlo.unstructuredMedianEndingUsdM}M
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Cumulative Tax Structuring Alpha</p>
                <p className="text-xl font-semibold font-mono tabular-nums text-emerald-700 mt-1">
                  +${monteCarlo.cumulativeTaxAlphaUsdM}M
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Downside P10 / Upside P90</p>
                <p className="text-xl font-semibold font-mono tabular-nums text-slate-800 mt-1">
                  ${monteCarlo.p10EndingRealUsdM}M / ${monteCarlo.p90EndingRealUsdM}M
                </p>
              </div>
            </div>
            <MonteCarloFanChart data={monteCarlo} startAumUsdM={mandate.aumUsdM} />
          </div>
        )}

        {activeEngine === 'jcurve' && (
          <div className="space-y-6">
            {/* Manager Selection Quartile & Secondaries Pacing Controls (3 Capital Partners Lens) */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-4 bg-slate-50 border border-slate-200">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-slate-800 mr-1">
                  PE Manager Selection Quartile:
                </span>
                {(['top', 'median', 'bottom'] as const).map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => setPeQuartile(q)}
                    className={`px-3 py-1 text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                      peQuartile === q
                        ? 'bg-[#0B2545] border-[#0B2545] text-white'
                        : 'bg-white border-slate-300 text-slate-700 hover:border-[#0B2545]'
                    }`}
                  >
                    {q === 'top' ? 'Top Quartile' : q === 'median' ? 'Median Manager' : 'Bottom Quartile'}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-3 text-xs">
                <label htmlFor="secondaries-blend" className="font-medium text-slate-700 whitespace-nowrap">
                  LP Secondaries Blend: <strong className="font-mono tabular-nums text-[#0B2545]">{secondariesPct}%</strong>
                </label>
                <input
                  id="secondaries-blend"
                  type="range"
                  min={0}
                  max={50}
                  step={5}
                  value={secondariesPct}
                  onChange={(e) => setSecondariesPct(Number(e.target.value))}
                  className="w-32 accent-[#0B2545] cursor-pointer"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 pb-4 border-b border-slate-200">
              <div>
                <p className="text-xs text-slate-500">Private Markets Target NAV</p>
                <p className="text-xl font-semibold font-mono tabular-nums text-[#0B2545] mt-1">
                  ${jCurve.totalPrivateTargetUsdM}M
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Annual Vintage Commitment</p>
                <p className="text-xl font-semibold font-mono tabular-nums text-[#0B2545] mt-1">
                  ${jCurve.annualCommitmentUsdM}M/yr
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Peak Funding Trough</p>
                <p className="text-xl font-semibold font-mono tabular-nums text-amber-700 mt-1">
                  {jCurve.peakFundingTroughUsdM < 0
                    ? `-$${Math.abs(jCurve.peakFundingTroughUsdM).toFixed(1)}M`
                    : `$${jCurve.peakFundingTroughUsdM.toFixed(1)}M`}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Self-Funding Breakeven</p>
                <p className="text-xl font-semibold font-mono tabular-nums text-emerald-700 mt-1">
                  {jCurve.breakevenYear ? `Year ${jCurve.breakevenYear}` : 'Year 10+'}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Yr-10 Projected DPI / TVPI</p>
                <p className="text-xl font-semibold font-mono tabular-nums text-[#0B2545] mt-1">
                  {jCurve.year10Dpi}x / {jCurve.year10Tvpi}x
                </p>
              </div>
            </div>
            <JCurveChart data={jCurve} />
          </div>
        )}

        {activeEngine === 'esg' && (
          <EsgImpactPanel
            weights={weights}
            esgConfig={esgConfig}
            onUpdateEsgConfig={onUpdateEsgConfig}
          />
        )}
      </section>
    </div>
  );
}
