import { useMemo } from 'react';
import { ShieldAlert, ShieldCheck } from 'lucide-react';
import { computeCrossBorderTaxComparison } from '../lib/taxAndEsgModels';
import type { ClientMandate, GovernanceState, TaxTransferProfile } from '../types/case';

interface CrossBorderTaxCalculatorProps {
  mandate: ClientMandate;
  governance: GovernanceState;
  taxProfile: TaxTransferProfile;
  onUpdateTaxProfile: (next: TaxTransferProfile) => void;
}

export function CrossBorderTaxCalculator({
  mandate,
  governance,
  taxProfile,
  onUpdateTaxProfile,
}: CrossBorderTaxCalculatorProps) {
  const results = useMemo(
    () => computeCrossBorderTaxComparison(mandate, taxProfile, governance),
    [mandate, taxProfile, governance],
  );

  const heirSum =
    taxProfile.hkHeirSharePct +
    taxProfile.sgHeirSharePct +
    taxProfile.usHeirSharePct +
    taxProfile.ukHeirSharePct;

  const bestStructure = [...results].sort(
    (a, b) => b.ending30YrNetWealthUsdM - a.ending30YrNetWealthUsdM,
  )[0];
  const maxEndingWealth = Math.max(10, ...results.map((r) => r.ending30YrNetWealthUsdM));

  return (
    <section className="bg-white border border-slate-200 p-6 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <p className="text-xs font-mono text-[#9A6B2F] mb-1">
            Intergenerational Estate &amp; Cross-Border Tax Engine
          </p>
          <h2 className="text-xl font-semibold text-[#0B2545]">
            Hong Kong FIHV vs. Singapore 13U vs. Offshore Trust Calculator
          </h2>
          <p className="text-xs text-slate-600 mt-1 max-w-2xl">
            Models annual withholding/income tax drag, statutory substance costs, and two generational
            wealth transfers (G1→G2 and G2→G3) across multi-jurisdiction heirs including US-situs 40%
            estate tax and UK IHT exposure.
          </p>
        </div>

        {bestStructure && (
          <div className="text-left lg:text-right shrink-0">
            <p className="text-xs text-slate-500">Highest 30-Yr Net Preservation</p>
            <p className="text-sm font-semibold text-[#0B2545] mt-0.5">{bestStructure.shortName}</p>
            <p className="text-xs font-mono tabular-nums font-semibold text-emerald-700">
              +${bestStructure.total30YrTaxSavedUsdM}M saved vs. unstructured
            </p>
          </div>
        )}
      </div>

      {/* Interactive Tax Residency & Structuring Parameters */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-5 space-y-4">
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-xs font-semibold text-slate-900">Heir Tax Residency Split (%)</p>
            <span
              className={`text-xs font-mono tabular-nums ${
                Math.abs(heirSum - 100) <= 0.5 ? 'text-emerald-700' : 'text-amber-700'
              }`}
            >
              Sum: {heirSum}%
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="tax-hk-heir" className="block text-[11px] font-medium text-slate-700 mb-1">
                Hong Kong SAR Heirs (%)
              </label>
              <input
                id="tax-hk-heir"
                type="number"
                min={0}
                max={100}
                value={taxProfile.hkHeirSharePct}
                onChange={(e) =>
                  onUpdateTaxProfile({
                    ...taxProfile,
                    hkHeirSharePct: Math.max(0, Math.min(100, Number(e.target.value) || 0)),
                  })
                }
                className="w-full px-3 py-1.5 text-xs font-mono tabular-nums border border-slate-300 bg-white focus:outline-none focus:border-[#0B2545]"
              />
            </div>

            <div>
              <label htmlFor="tax-sg-heir" className="block text-[11px] font-medium text-slate-700 mb-1">
                Singapore Heirs (%)
              </label>
              <input
                id="tax-sg-heir"
                type="number"
                min={0}
                max={100}
                value={taxProfile.sgHeirSharePct}
                onChange={(e) =>
                  onUpdateTaxProfile({
                    ...taxProfile,
                    sgHeirSharePct: Math.max(0, Math.min(100, Number(e.target.value) || 0)),
                  })
                }
                className="w-full px-3 py-1.5 text-xs font-mono tabular-nums border border-slate-300 bg-white focus:outline-none focus:border-[#0B2545]"
              />
            </div>

            <div>
              <label htmlFor="tax-us-heir" className="block text-[11px] font-medium text-slate-700 mb-1">
                US Tax-Resident Heirs (%)
              </label>
              <input
                id="tax-us-heir"
                type="number"
                min={0}
                max={100}
                value={taxProfile.usHeirSharePct}
                onChange={(e) =>
                  onUpdateTaxProfile({
                    ...taxProfile,
                    usHeirSharePct: Math.max(0, Math.min(100, Number(e.target.value) || 0)),
                  })
                }
                className="w-full px-3 py-1.5 text-xs font-mono tabular-nums border border-slate-300 bg-white focus:outline-none focus:border-[#0B2545]"
              />
            </div>

            <div>
              <label htmlFor="tax-uk-heir" className="block text-[11px] font-medium text-slate-700 mb-1">
                UK Tax-Resident Heirs (%)
              </label>
              <input
                id="tax-uk-heir"
                type="number"
                min={0}
                max={100}
                value={taxProfile.ukHeirSharePct}
                onChange={(e) =>
                  onUpdateTaxProfile({
                    ...taxProfile,
                    ukHeirSharePct: Math.max(0, Math.min(100, Number(e.target.value) || 0)),
                  })
                }
                className="w-full px-3 py-1.5 text-xs font-mono tabular-nums border border-slate-300 bg-white focus:outline-none focus:border-[#0B2545]"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-2 border-t border-slate-200">
            <div>
              <label htmlFor="tax-us-situs" className="block text-[11px] font-medium text-slate-700 mb-1">
                US-Situs Assets (%)
              </label>
              <input
                id="tax-us-situs"
                type="number"
                min={0}
                max={100}
                value={taxProfile.usSitusEquityPct}
                onChange={(e) =>
                  onUpdateTaxProfile({
                    ...taxProfile,
                    usSitusEquityPct: Math.max(0, Math.min(100, Number(e.target.value) || 0)),
                  })
                }
                className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums border border-slate-300 bg-white focus:outline-none focus:border-[#0B2545]"
              />
            </div>

            <div>
              <label htmlFor="tax-g1-yr" className="block text-[11px] font-medium text-slate-700 mb-1">
                G1→G2 Year
              </label>
              <input
                id="tax-g1-yr"
                type="number"
                min={1}
                max={25}
                value={taxProfile.yearsToG1Transfer}
                onChange={(e) =>
                  onUpdateTaxProfile({
                    ...taxProfile,
                    yearsToG1Transfer: Math.max(1, Math.min(25, Number(e.target.value) || 12)),
                  })
                }
                className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums border border-slate-300 bg-white focus:outline-none focus:border-[#0B2545]"
              />
            </div>

            <div>
              <label htmlFor="tax-g2-yr" className="block text-[11px] font-medium text-slate-700 mb-1">
                G2→G3 Year
              </label>
              <input
                id="tax-g2-yr"
                type="number"
                min={5}
                max={40}
                value={taxProfile.yearsToG2Transfer}
                onChange={(e) =>
                  onUpdateTaxProfile({
                    ...taxProfile,
                    yearsToG2Transfer: Math.max(5, Math.min(40, Number(e.target.value) || 28)),
                  })
                }
                className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums border border-slate-300 bg-white focus:outline-none focus:border-[#0B2545]"
              />
            </div>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-slate-200">
            <label className="flex items-start gap-2.5 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={taxProfile.useOffshoreBlockerUcits}
                onChange={(e) =>
                  onUpdateTaxProfile({
                    ...taxProfile,
                    useOffshoreBlockerUcits: e.target.checked,
                  })
                }
                className="mt-0.5 accent-[#0B2545]"
              />
              <span>
                <strong className="text-slate-900 block">
                  Deploy Irish UCITS ETFs &amp; Cayman/HK Corporate Blockers
                </strong>
                <span className="text-slate-500">
                  Cuts US dividend WHT from 30% to 15% and eliminates 40% US-situs estate tax on non-US trusts.
                </span>
              </span>
            </label>

            <label className="flex items-start gap-2.5 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={taxProfile.ringFenceNonQualifyingSpv}
                onChange={(e) =>
                  onUpdateTaxProfile({
                    ...taxProfile,
                    ringFenceNonQualifyingSpv: e.target.checked,
                  })
                }
                className="mt-0.5 accent-[#0B2545]"
              />
              <span>
                <strong className="text-slate-900 block">
                  Ring-Fence Physical Gold &amp; Real Estate into Separate SPVs
                </strong>
                <span className="text-slate-500">
                  Protects HK FIHV from breaching the statutory 5% incidental non-qualifying income cap.
                </span>
              </span>
            </label>
          </div>
        </div>

        {/* Visual 30-Year Net Wealth Comparison Bar Chart */}
        <div className="xl:col-span-7 space-y-4">
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-xs font-semibold text-slate-900">
              Projected Year-{mandate.horizonYears} Net Intergenerational Wealth ($M USD, After Estate Transfers)
            </p>
            <span className="text-[11px] font-mono tabular-nums text-slate-500">
              Start AUM: ${mandate.aumUsdM}M · Pre-Tax Return: {taxProfile.expectedPreTaxReturnPct}%
            </span>
          </div>

          <div className="space-y-3.5">
            {results.map((r) => {
              const barPct = Math.max(4, (r.ending30YrNetWealthUsdM / maxEndingWealth) * 100);
              const isBest = bestStructure?.id === r.id;
              return (
                <div key={r.id}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs mb-1">
                    <span className={isBest ? 'font-semibold text-[#0B2545]' : 'font-medium text-slate-800'}>
                      {r.name}
                    </span>
                    <span className="font-mono tabular-nums text-slate-700">
                      <strong className="text-slate-900">${r.ending30YrNetWealthUsdM}M</strong>
                      {r.total30YrTaxSavedUsdM > 0 && (
                        <span className="text-emerald-700 ml-2">(+${r.total30YrTaxSavedUsdM}M)</span>
                      )}
                    </span>
                  </div>
                  <div className="h-2.5 bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full transition-all ${
                        r.id === 'unstructured_taxable'
                          ? 'bg-slate-400'
                          : r.id === 'offshore_trust_only'
                            ? 'bg-amber-600'
                            : isBest
                              ? 'bg-[#0F766E]'
                              : 'bg-[#0B2545]'
                      }`}
                      style={{ width: `${barPct}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">{r.keyTakeaway}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Institutional Side-by-Side Matrix */}
      <div className="overflow-x-auto pt-4 border-t border-slate-200">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-200 text-[11px] font-semibold text-slate-500">
              <th className="py-2 pr-4">Structure</th>
              <th className="py-2 px-3 text-right">Tax Drag</th>
              <th className="py-2 px-3 text-right">Annual Admin</th>
              <th className="py-2 px-3 text-right">G1→G2 Estate Tax</th>
              <th className="py-2 px-3 text-right">G2→G3 Estate Tax</th>
              <th className="py-2 px-3 text-right">Yr-{mandate.horizonYears} Net Wealth</th>
              <th className="py-2 px-3 text-right">30-Yr Tax Saved</th>
              <th className="py-2 pl-3 text-right">Audit Risk</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
            {results.map((r) => (
              <tr key={r.id} className="hover:bg-slate-50">
                <td className="py-2.5 pr-4 font-sans">
                  <span className="font-semibold text-slate-900 block">{r.shortName}</span>
                  <span className="text-[11px] text-slate-500">{r.jurisdictionSummary}</span>
                </td>
                <td className="py-2.5 px-3 text-right text-slate-800">{r.annualTaxDragBps} bps</td>
                <td className="py-2.5 px-3 text-right text-slate-600">${r.annualSubstanceCostUsdK}K</td>
                <td className="py-2.5 px-3 text-right text-red-700">
                  {r.g1ToG2EstateTaxUsdM > 0 ? `-$${r.g1ToG2EstateTaxUsdM.toFixed(1)}M` : '$0.0M'}
                </td>
                <td className="py-2.5 px-3 text-right text-red-700">
                  {r.g2ToG3EstateTaxUsdM > 0 ? `-$${r.g2ToG3EstateTaxUsdM.toFixed(1)}M` : '$0.0M'}
                </td>
                <td className="py-2.5 px-3 text-right font-semibold text-[#0B2545]">
                  ${r.ending30YrNetWealthUsdM.toFixed(1)}M
                </td>
                <td
                  className={`py-2.5 px-3 text-right font-semibold ${
                    r.total30YrTaxSavedUsdM > 0 ? 'text-emerald-700' : 'text-slate-500'
                  }`}
                >
                  {r.total30YrTaxSavedUsdM > 0
                    ? `+$${r.total30YrTaxSavedUsdM.toFixed(1)}M`
                    : 'Baseline'}
                </td>
                <td className="py-2.5 pl-3 text-right font-sans">
                  <span
                    className={`inline-flex items-center gap-1 font-semibold ${
                      r.complianceRisk === 'Low' ? 'text-emerald-700' : 'text-red-700'
                    }`}
                  >
                    {r.complianceRisk === 'Low' ? (
                      <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    {r.complianceRisk}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
