import { useMemo } from 'react';
import { computeEsgPortfolioMetrics } from '../lib/taxAndEsgModels';
import type { EsgMandateConfig, PortfolioWeights } from '../types/case';

interface EsgImpactPanelProps {
  weights: PortfolioWeights;
  esgConfig: EsgMandateConfig;
  onUpdateEsgConfig: (next: EsgMandateConfig) => void;
}

const ESG_CONTROLS: Array<{
  key: keyof EsgMandateConfig;
  title: string;
  sleeve: string;
  detail: string;
}> = [
  {
    key: 'peClimateTransitionTilt',
    title: 'ILPA / EDCI Climate-Aligned PE Buyout',
    sleeve: 'Private Equity',
    detail: 'Mandate EDCI carbon reporting & operational decarbonization value-creation plans (+25 bps exit multiple alpha).',
  },
  {
    key: 'privateCreditSustainabilityLinked',
    title: 'Sustainability-Linked Direct Lending Covenants',
    sleeve: 'Private Credit',
    detail: 'Senior first-lien loans with 10–15 bps KPI margin ratchets tied to Scope 1+2 emissions & board governance.',
  },
  {
    key: 'energyCleanTransitionTilt',
    title: 'Energy Transition Metals & Grid Commodities',
    sleeve: 'Energy & Commodities',
    detail: 'Shift commodity hedge from thermal coal toward copper, LNG, uranium & grid-electrification inputs.',
  },
  {
    key: 'realEstateGreenCertified',
    title: 'BEAM Plus Platinum / LEED Gold Core+ Real Estate',
    sleeve: 'Real Estate',
    detail: 'Capture green rental premia and avoid brown-building regulatory stranding across APAC & EU logistics.',
  },
  {
    key: 'infraRenewablesFocus',
    title: 'Regulated Clean Grid & BESS Infrastructure',
    sleeve: 'Infrastructure',
    detail: 'Prioritize inflation-linked renewable transmission & utility-scale battery storage with contracted PPAs.',
  },
  {
    key: 'excludeFossilThermalCoal',
    title: 'Public Equities Thermal Coal & Controversial Exclusions',
    sleeve: 'Public Core',
    detail: 'Screen >5% thermal coal revenue and UN Global Compact violators from global quality equity sleeve.',
  },
];

export function EsgImpactPanel({
  weights,
  esgConfig,
  onUpdateEsgConfig,
}: EsgImpactPanelProps) {
  const esg = useMemo(() => computeEsgPortfolioMetrics(weights, esgConfig), [weights, esgConfig]);

  return (
    <div className="space-y-6">
      {/* Top ESG & Carbon Intensity KPI Strip */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 pb-5 border-b border-slate-200">
        <div>
          <p className="text-xs text-slate-500">Composite ESG Score</p>
          <p className="text-2xl font-semibold font-mono tabular-nums text-[#0B2545] mt-1">
            {esg.overallScore.toFixed(1)} <span className="text-xs font-normal text-slate-500">/ 100</span>
          </p>
          <p className="text-[11px] font-mono tabular-nums text-slate-500 mt-0.5">
            E {esg.envScore} · S {esg.socScore} · G {esg.govScore}
          </p>
        </div>

        <div>
          <p className="text-xs text-slate-500">Carbon Intensity (WACI)</p>
          <p className="text-2xl font-semibold font-mono tabular-nums text-[#0B2545] mt-1">
            {esg.portfolioWaci}
          </p>
          <p
            className={`text-[11px] font-mono tabular-nums mt-0.5 ${
              esg.waciReductionPct >= 0 ? 'text-emerald-700 font-semibold' : 'text-amber-700 font-semibold'
            }`}
          >
            {esg.waciReductionPct >= 0
              ? `-${esg.waciReductionPct}% vs 60/40 (${esg.benchmark6040Waci})`
              : `+${Math.abs(esg.waciReductionPct)}% vs 60/40 (${esg.benchmark6040Waci})`}
          </p>
        </div>

        <div>
          <p className="text-xs text-slate-500">Green Taxonomy Alignment</p>
          <p className="text-2xl font-semibold font-mono tabular-nums text-emerald-700 mt-1">
            {esg.greenTaxonomyAlignmentPct}%
          </p>
          <p className="text-[11px] font-mono tabular-nums text-slate-500 mt-0.5">
            SFDR Art 8/9: {esg.article8And9SharePct}%
          </p>
        </div>

        <div>
          <p className="text-xs text-slate-500">Private Markets EDCI Coverage</p>
          <p className="text-2xl font-semibold font-mono tabular-nums text-[#0B2545] mt-1">
            {esg.privateMarketsEdciCoveragePct}%
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">ILPA ESG Data Convergence</p>
        </div>

        <div>
          <p className="text-xs text-slate-500">Carbon-Tax Shock Alpha</p>
          <p
            className={`text-2xl font-semibold font-mono tabular-nums mt-1 ${
              esg.carbonTaxShockOutperformanceBps >= 0 ? 'text-emerald-700' : 'text-red-700'
            }`}
          >
            {esg.carbonTaxShockOutperformanceBps >= 0 ? '+' : ''}
            {esg.carbonTaxShockOutperformanceBps} bps
          </p>
          <p className="text-[11px] font-mono tabular-nums text-slate-500 mt-0.5">
            Return impact: {esg.netReturnImpactBps >= 0 ? '+' : ''}
            {esg.netReturnImpactBps} bps/yr
          </p>
        </div>
      </div>

      {/* Alternative Sleeve ESG Mandate Controls */}
      <div>
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
          <p className="text-xs font-semibold text-slate-900">
            Alternative Investment &amp; Private Equity ESG Mandate Toggles
          </p>
          <span className="text-[11px] text-slate-500">
            Toggle active manager underwriting rules to quantify carbon intensity vs. return trade-offs
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {ESG_CONTROLS.map((ctrl) => {
            const active = esgConfig[ctrl.key];
            return (
              <label
                key={ctrl.key}
                className={`flex items-start gap-2.5 p-3.5 border transition-colors cursor-pointer ${
                  active
                    ? 'border-[#0B2545] bg-[#0B2545]/[0.03]'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <input
                  type="checkbox"
                  checked={active}
                  onChange={(e) =>
                    onUpdateEsgConfig({ ...esgConfig, [ctrl.key]: e.target.checked })
                  }
                  className="mt-0.5 accent-[#0B2545]"
                />
                <span className="text-xs">
                  <span className="block font-semibold text-slate-900">{ctrl.title}</span>
                  <span className="block text-[11px] text-[#9A6B2F] mt-0.5">{ctrl.sleeve}</span>
                  <span className="block text-[11px] text-slate-600 mt-1 leading-snug">
                    {ctrl.detail}
                  </span>
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Sleeve-by-Sleeve ESG & Sustainability Attribution Table */}
      <div className="overflow-x-auto pt-4 border-t border-slate-200">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-200 text-[11px] font-semibold text-slate-500">
              <th className="py-2 pr-4">Asset Sleeve</th>
              <th className="py-2 px-3 text-right">Weight</th>
              <th className="py-2 px-3 text-right">ESG Score</th>
              <th className="py-2 px-3 text-right">E / S / G</th>
              <th className="py-2 px-3 text-right">WACI (tCO2e/$M)</th>
              <th className="py-2 px-3 text-right">Green Taxonomy</th>
              <th className="py-2 px-3 text-right">SFDR Class</th>
              <th className="py-2 pl-3 text-right">EDCI Coverage</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
            {esg.sleeveBreakdown
              .filter((row) => row.weightPct > 0)
              .map((row) => (
                <tr key={row.assetId} className="hover:bg-slate-50">
                  <td className="py-2.5 pr-4 font-sans font-medium text-slate-900">
                    {row.assetName}
                  </td>
                  <td className="py-2.5 px-3 text-right text-slate-700">{row.weightPct}%</td>
                  <td className="py-2.5 px-3 text-right font-semibold text-[#0B2545]">
                    {row.compositeScore}
                  </td>
                  <td className="py-2.5 px-3 text-right text-slate-600">
                    {row.envScore} / {row.socScore} / {row.govScore}
                  </td>
                  <td
                    className={`py-2.5 px-3 text-right ${
                      row.carbonIntensityWaci > 200
                        ? 'text-red-700 font-semibold'
                        : row.carbonIntensityWaci < 90
                          ? 'text-emerald-700'
                          : 'text-slate-700'
                    }`}
                  >
                    {row.carbonIntensityWaci}
                  </td>
                  <td className="py-2.5 px-3 text-right text-emerald-700">
                    {row.greenTaxonomyPct}%
                  </td>
                  <td className="py-2.5 px-3 text-right font-sans text-slate-700">
                    {row.sfdrClass}
                  </td>
                  <td className="py-2.5 pl-3 text-right text-slate-600">
                    {row.edciReportingCoveragePct}%
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
