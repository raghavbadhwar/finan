import { useState } from 'react';
import { Check, Plus, ShieldAlert, ShieldCheck } from 'lucide-react';
import { HUB_ARCHITECTURES } from '../data/foahk2027';
import type {
  ClientMandate,
  GovernanceClause,
  GovernanceState,
  HubArchitectureId,
  TaxTransferProfile,
} from '../types/case';
import { CrossBorderTaxCalculator } from './CrossBorderTaxCalculator';

interface GovernanceViewProps {
  mandate: ClientMandate;
  governance: GovernanceState;
  taxProfile: TaxTransferProfile;
  aumUsdM: number;
  onUpdateGovernance: (next: GovernanceState) => void;
  onUpdateTaxProfile: (next: TaxTransferProfile) => void;
}

const PILLARS: Array<'All' | GovernanceClause['pillar']> = [
  'All',
  'Trust & Tax',
  'Succession',
  'Family Constitution',
  'Regulatory & Risk',
];

export function GovernanceView({
  mandate,
  governance,
  taxProfile,
  aumUsdM,
  onUpdateGovernance,
  onUpdateTaxProfile,
}: GovernanceViewProps) {
  const [pillarFilter, setPillarFilter] = useState<'All' | GovernanceClause['pillar']>('All');
  const [newTitle, setNewTitle] = useState('');
  const [newDetail, setNewDetail] = useState('');
  const [newPillar, setNewPillar] = useState<GovernanceClause['pillar']>('Family Constitution');

  const activeHub = HUB_ARCHITECTURES[governance.architectureId];

  // HK FIHV Statutory Substance Verification (Inland Revenue Amendment Ordinance 2023)
  const fihvAssetPass = governance.fihvQualifyingAssetsHkdM >= 240;
  const fihvStaffPass = governance.hkLocalStaffCount >= 2;
  const fihvOpexPass = governance.hkLocalOpexHkdM >= 2.0;
  const fihvCompliant =
    governance.architectureId === 'hk_fihv_trust' || governance.architectureId === 'dual_hub_hk_sg'
      ? fihvAssetPass && fihvStaffPass && fihvOpexPass
      : false;

  const completedCount = governance.clauses.filter((c) => c.completed).length;
  const completionPct = Math.round((completedCount / Math.max(1, governance.clauses.length)) * 100);
  const filteredClauses =
    pillarFilter === 'All'
      ? governance.clauses
      : governance.clauses.filter((c) => c.pillar === pillarFilter);

  const nextGenBudgetUsdM = ((aumUsdM * governance.nextGenTrainingBudgetPct) / 100).toFixed(2);

  function toggleClause(id: string) {
    onUpdateGovernance({
      ...governance,
      clauses: governance.clauses.map((c) =>
        c.id === id ? { ...c, completed: !c.completed } : c,
      ),
    });
  }

  function handleAddClause(e: React.FormEvent) {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const item: GovernanceClause = {
      id: `clause_${Date.now()}`,
      pillar: newPillar,
      title: newTitle.trim(),
      detail: newDetail.trim() || 'Custom Round 2 governance provision added by team.',
      completed: false,
      owner: 'Team Governance Lead',
      priority: 'High',
    };
    onUpdateGovernance({
      ...governance,
      clauses: [...governance.clauses, item],
    });
    setNewTitle('');
    setNewDetail('');
  }

  return (
    <div className="space-y-6">
      {/* Jurisdictional & Tax Architecture Selector */}
      <section className="bg-white border border-slate-200 p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
          <div>
            <h1 className="text-2xl font-semibold text-[#0B2545]">
              Round 2: Trust, Tax &amp; Legacy Governance Architecture
            </h1>
            <p className="text-xs text-slate-600 mt-1">
              Selecting a hub structure automatically updates the effective tax drag inside your
              30-year Monte Carlo wealth projection in Quant Lab.
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-600">
            Clauses Complete: <strong className="text-[#0B2545]">{completedCount}/{governance.clauses.length} ({completionPct}%)</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {(Object.keys(HUB_ARCHITECTURES) as HubArchitectureId[]).map((id) => {
            const spec = HUB_ARCHITECTURES[id];
            const selected = governance.architectureId === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onUpdateGovernance({ ...governance, architectureId: id })}
                className={`text-left p-4 border transition-colors cursor-pointer ${
                  selected
                    ? 'border-[#0B2545] bg-[#0B2545]/[0.03]'
                    : 'border-slate-200 bg-white hover:border-slate-400'
                }`}
              >
                <p className="text-xs font-mono tabular-nums text-[#9A6B2F] mb-1">
                  Tax Drag: {spec.effectiveTaxDragBps} bps/yr · Admin ${spec.annualAdminCostUsdK}K
                </p>
                <p className="text-sm font-semibold text-slate-900 leading-snug">{spec.name}</p>
                <p className="text-xs text-slate-500 mt-1">{spec.jurisdiction}</p>
              </button>
            );
          })}
        </div>

        {/* Active Architecture Blueprint Details */}
        <div className="mt-6 pt-5 border-t border-slate-200 grid grid-cols-1 lg:grid-cols-3 gap-6 text-xs">
          <div>
            <p className="font-semibold text-slate-900 mb-2">Core Legal Vehicles</p>
            <ul className="space-y-1.5 text-slate-600 list-disc pl-4">
              {activeHub.keyVehicles.map((v) => (
                <li key={v}>{v}</li>
              ))}
            </ul>
          </div>
          <div>
            <p className="font-semibold text-slate-900 mb-2">Statutory &amp; Regulatory Anchors</p>
            <ul className="space-y-1.5 text-slate-600 list-disc pl-4">
              {activeHub.regulatoryAnchors.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </div>
          <div>
            <p className="font-semibold text-slate-900 mb-2">Judge-Defensible Watchouts</p>
            <ul className="space-y-1.5 text-slate-600 list-disc pl-4">
              {activeHub.watchouts.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Cross-Border Intergenerational Tax Optimization Calculator */}
      <CrossBorderTaxCalculator
        mandate={mandate}
        governance={governance}
        taxProfile={taxProfile}
        onUpdateTaxProfile={onUpdateTaxProfile}
      />

      {/* HK FIHV Statutory Substance Checker & Fiduciary Config */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-5 bg-white border border-slate-200 p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-[#0B2545]">
              HK FIHV Substance &amp; Trustee Config
            </h2>
            {governance.architectureId === 'hk_fihv_trust' ||
            governance.architectureId === 'dual_hub_hk_sg' ? (
              <span
                className={`inline-flex items-center gap-1 text-xs font-semibold ${
                  fihvCompliant ? 'text-emerald-700' : 'text-red-700'
                }`}
              >
                {fihvCompliant ? (
                  <>
                    <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                    Statutory Compliant
                  </>
                ) : (
                  <>
                    <ShieldAlert className="w-4 h-4" aria-hidden="true" />
                    Threshold Breach
                  </>
                )}
              </span>
            ) : (
              <span className="text-xs text-slate-500">Non-HK Hub Selected</span>
            )}
          </div>

          <div className="space-y-3">
            <div>
              <label htmlFor="trustee-model" className="block text-xs font-medium text-slate-700 mb-1">
                Fiduciary &amp; Trustee Governance Model
              </label>
              <select
                id="trustee-model"
                value={governance.trusteeModel}
                onChange={(e) =>
                  onUpdateGovernance({
                    ...governance,
                    trusteeModel: e.target.value as GovernanceState['trusteeModel'],
                  })
                }
                className="w-full px-3 py-2 text-xs border border-slate-300 bg-white focus:outline-none focus:border-[#0B2545]"
              >
                <option value="Hybrid PTC + Corporate Protector">
                  Hybrid PTC + Independent Corporate Protector
                </option>
                <option value="Private Trust Company (PTC)">
                  Family-Controlled Private Trust Company (PTC)
                </option>
                <option value="Licensed Corporate Trustee">
                  Institutional Licensed Corporate Trustee
                </option>
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="fihv-assets" className="block text-xs font-medium text-slate-700 mb-1">
                  Qualifying Assets (HK$M · Min 240)
                </label>
                <input
                  id="fihv-assets"
                  type="number"
                  min={0}
                  value={governance.fihvQualifyingAssetsHkdM}
                  onChange={(e) =>
                    onUpdateGovernance({
                      ...governance,
                      fihvQualifyingAssetsHkdM: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                  className="w-full px-3 py-2 text-xs font-mono tabular-nums border border-slate-300 bg-white focus:outline-none focus:border-[#0B2545]"
                />
                <p className={`text-[11px] mt-1 ${fihvAssetPass ? 'text-emerald-700' : 'text-red-700'}`}>
                  {fihvAssetPass ? 'Pass: Exceeds HK$240M Schedule 16C floor' : 'Fail: Below HK$240M minimum'}
                </p>
              </div>

              <div>
                <label htmlFor="fihv-staff" className="block text-xs font-medium text-slate-700 mb-1">
                  Full-Time HK Staff (Min 2)
                </label>
                <input
                  id="fihv-staff"
                  type="number"
                  min={0}
                  value={governance.hkLocalStaffCount}
                  onChange={(e) =>
                    onUpdateGovernance({
                      ...governance,
                      hkLocalStaffCount: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                  className="w-full px-3 py-2 text-xs font-mono tabular-nums border border-slate-300 bg-white focus:outline-none focus:border-[#0B2545]"
                />
                <p className={`text-[11px] mt-1 ${fihvStaffPass ? 'text-emerald-700' : 'text-red-700'}`}>
                  {fihvStaffPass ? 'Pass: Meets >= 2 HK employees' : 'Fail: Requires >= 2 HK employees'}
                </p>
              </div>

              <div>
                <label htmlFor="fihv-opex" className="block text-xs font-medium text-slate-700 mb-1">
                  Annual HK Opex (HK$M · Min 2.0)
                </label>
                <input
                  id="fihv-opex"
                  type="number"
                  step={0.5}
                  min={0}
                  value={governance.hkLocalOpexHkdM}
                  onChange={(e) =>
                    onUpdateGovernance({
                      ...governance,
                      hkLocalOpexHkdM: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                  className="w-full px-3 py-2 text-xs font-mono tabular-nums border border-slate-300 bg-white focus:outline-none focus:border-[#0B2545]"
                />
                <p className={`text-[11px] mt-1 ${fihvOpexPass ? 'text-emerald-700' : 'text-red-700'}`}>
                  {fihvOpexPass ? 'Pass: Exceeds HK$2.0M local opex' : 'Fail: Below HK$2.0M minimum'}
                </p>
              </div>

              <div>
                <label htmlFor="nextgen-pct" className="block text-xs font-medium text-slate-700 mb-1">
                  Next-Gen Sandbox (% AUM · ${nextGenBudgetUsdM}M)
                </label>
                <input
                  id="nextgen-pct"
                  type="number"
                  step={0.5}
                  min={0}
                  max={10}
                  value={governance.nextGenTrainingBudgetPct}
                  onChange={(e) =>
                    onUpdateGovernance({
                      ...governance,
                      nextGenTrainingBudgetPct: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                  className="w-full px-3 py-2 text-xs font-mono tabular-nums border border-slate-300 bg-white focus:outline-none focus:border-[#0B2545]"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  Mentored G2/G3 IC apprenticeship allocation
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Family Constitution & Governance Clauses Checklist */}
        <div className="xl:col-span-7 bg-white border border-slate-200 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 mb-4">
            <h2 className="text-lg font-semibold text-[#0B2545]">
              Intergenerational Governance &amp; Risk Checklist
            </h2>
            <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100">
              {PILLARS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPillarFilter(p)}
                  className={`px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    pillarFilter === p
                      ? 'bg-white text-[#0B2545] shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-slate-200">
            {filteredClauses.map((clause) => (
              <div key={clause.id} className="py-3.5 flex items-start gap-3">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={clause.completed}
                  aria-label={`Mark "${clause.title}" as ${clause.completed ? 'incomplete' : 'complete'}`}
                  onClick={() => toggleClause(clause.id)}
                  className={`mt-0.5 w-5 h-5 border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                    clause.completed
                      ? 'bg-[#0B2545] border-[#0B2545] text-white'
                      : 'bg-white border-slate-300 hover:border-[#0B2545]'
                  }`}
                >
                  {clause.completed && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                </button>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p
                      className={`text-sm font-semibold ${
                        clause.completed ? 'text-slate-900' : 'text-slate-800'
                      }`}
                    >
                      {clause.title}
                    </p>
                    <span className="text-xs text-slate-500">
                      {clause.pillar} · {clause.priority} · {clause.owner}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{clause.detail}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Add Custom Clause Form */}
          <form onSubmit={handleAddClause} className="mt-5 pt-4 border-t border-slate-200 space-y-3">
            <p className="text-xs font-semibold text-slate-900">Add Custom Round 2 Governance Provision</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="text"
                aria-label="New governance clause title"
                placeholder="Provision title (e.g. G2 Buy-Sell Liquidity Facility)"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="sm:col-span-2 px-3 py-2 text-xs border border-slate-300 bg-white focus:outline-none focus:border-[#0B2545]"
              />
              <select
                aria-label="New governance clause pillar"
                value={newPillar}
                onChange={(e) => setNewPillar(e.target.value as GovernanceClause['pillar'])}
                className="px-3 py-2 text-xs border border-slate-300 bg-white focus:outline-none focus:border-[#0B2545]"
              >
                <option value="Trust & Tax">Trust &amp; Tax</option>
                <option value="Succession">Succession</option>
                <option value="Family Constitution">Family Constitution</option>
                <option value="Regulatory & Risk">Regulatory &amp; Risk</option>
              </select>
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                aria-label="New governance clause detail"
                placeholder="Implementation detail or legal safeguard..."
                value={newDetail}
                onChange={(e) => setNewDetail(e.target.value)}
                className="flex-1 px-3 py-2 text-xs border border-slate-300 bg-white focus:outline-none focus:border-[#0B2545]"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-[#0B2545] text-white text-xs font-semibold hover:bg-[#133863] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                Add Clause
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
