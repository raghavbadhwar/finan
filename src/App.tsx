import { useEffect, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Cpu,
  Download,
  Menu,
  Presentation,
  RotateCcw,
  Scale,
  Shield,
  X,
} from 'lucide-react';
import { BriefTimelineView } from './components/BriefTimelineView';
import { QuantLabView } from './components/QuantLabView';
import { AiHarnessView } from './components/AiHarnessView';
import { GovernanceView } from './components/GovernanceView';
import { DeckStudioView } from './components/DeckStudioView';
import { JudgeRedTeamView } from './components/JudgeRedTeamView';
import { loadWorkspace, resetWorkspaceStorage, saveWorkspace } from './lib/storage';
import { triggerDownload } from './lib/workspaceExport';
import type { WorkspaceState, WorkspaceTab } from './types/case';

const NAV_ITEMS: Array<{
  id: WorkspaceTab;
  label: string;
  subtitle: string;
  icon: typeof BookOpen;
}> = [
  { id: 'brief', label: 'Brief & Timeline', subtitle: 'Mandate & 2027 Dates', icon: BookOpen },
  { id: 'quant', label: 'Quant & Portfolio Lab', subtitle: 'Alts, Stress & Monte Carlo', icon: BarChart3 },
  { id: 'agents', label: 'AI Harness & Agents', subtitle: 'Multi-Model Orchestrator', icon: Cpu },
  { id: 'governance', label: 'Governance & Trusts', subtitle: 'HK FIHV, SG 13U & PTC', icon: Shield },
  { id: 'deck', label: 'Pitch Deck Studio', subtitle: '15-Min HKU iCube Deck', icon: Presentation },
  { id: 'judges', label: 'Judge Red-Team', subtitle: 'Rubric Audit & 10-Min Q&A', icon: Scale },
];

export default function App() {
  const [workspace, setWorkspace] = useState<WorkspaceState>(() => loadWorkspace());
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('brief');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    saveWorkspace(workspace);
  }, [workspace]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [activeTab]);

  function updateWorkspace(patch: Partial<WorkspaceState>) {
    setWorkspace((prev) => ({
      ...prev,
      ...patch,
      lastSavedAt: new Date().toISOString(),
    }));
  }

  function handleExportBundle() {
    triggerDownload(
      `meridian-foahk-2027-workspace-${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify(workspace, null, 2),
      'application/json',
    );
  }

  function handleResetWorkspace() {
    const fresh = resetWorkspaceStorage();
    setWorkspace(fresh);
  }

  const currentNav = NAV_ITEMS.find((n) => n.id === activeTab) || NAV_ITEMS[0];

  return (
    <div className="min-h-screen flex bg-[#F7F8FA] text-[#0F172A]">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 bg-white border-r border-slate-200 sticky top-0 h-screen">
        <div className="px-6 py-5 border-b border-slate-200">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('brief');
            }}
            className="block font-editorial text-xl font-semibold tracking-tight text-[#0B2545] whitespace-nowrap"
          >
            Meridian 2027
          </a>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto" aria-label="Workspace sections">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-start gap-3 px-3 py-2.5 text-left transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0B2545] text-white'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon
                  className={`w-4 h-4 mt-0.5 shrink-0 ${active ? 'text-[#E5C287]' : 'text-slate-500'}`}
                  aria-hidden="true"
                />
                <span className="min-w-0">
                  <span className="block text-xs font-semibold whitespace-nowrap truncate">
                    {item.label}
                  </span>
                  <span
                    className={`block text-[11px] truncate ${
                      active ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    {item.subtitle}
                  </span>
                </span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 text-[11px] text-slate-500 space-y-2">
          <div className="font-mono tabular-nums">
            <p className="text-slate-700 font-medium truncate">{workspace.mandate.familyName}</p>
            <p>AUM ${workspace.mandate.aumUsdM}M · Saved locally</p>
          </div>
          <button
            type="button"
            onClick={handleResetWorkspace}
            className="inline-flex items-center gap-1.5 text-xs text-slate-600 hover:text-[#0B2545] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset to Default Case
          </button>
        </div>
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-white h-full flex flex-col border-r border-slate-200">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <span className="font-editorial text-lg font-semibold text-[#0B2545]">
                Meridian 2027
              </span>
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1 overflow-y-auto" aria-label="Mobile workspace sections">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-3 text-left text-sm font-medium cursor-pointer ${
                      active ? 'bg-[#0B2545] text-white' : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Clean Top Header Bar */}
        <header className="sticky top-0 z-30 h-14 bg-white border-b border-slate-200 px-4 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-700 hover:text-[#0B2545] cursor-pointer"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
            <div className="flex items-center gap-2 text-xs text-slate-500 min-w-0 truncate">
              <span className="font-semibold text-[#0B2545] whitespace-nowrap">
                FOAHK 2027 Workbench
              </span>
              <span aria-hidden="true">/</span>
              <span className="text-slate-800 font-medium truncate">{currentNav.label}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleExportBundle}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#0B2545] text-white hover:bg-[#133863] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              Export Case Pack
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-8 max-w-[1280px] w-full mx-auto">
          {activeTab === 'brief' && (
            <BriefTimelineView
              mandate={workspace.mandate}
              onUpdateMandate={(mandate) => updateWorkspace({ mandate })}
              onNavigate={setActiveTab}
            />
          )}

          {activeTab === 'quant' && (
            <QuantLabView
              mandate={workspace.mandate}
              weights={workspace.weights}
              governance={workspace.governance}
              esgConfig={workspace.esgConfig}
              onUpdateWeights={(weights) => updateWorkspace({ weights })}
              onUpdateEsgConfig={(esgConfig) => updateWorkspace({ esgConfig })}
            />
          )}

          {activeTab === 'agents' && (
            <AiHarnessView
              workspace={workspace}
              onAddAgentRun={(run) =>
                updateWorkspace({ agentRuns: [run, ...workspace.agentRuns] })
              }
              onApplySuggestedWeights={(weights) => updateWorkspace({ weights })}
              onApplyGeneratedSlides={(slides) => updateWorkspace({ slides })}
              onSaveAudit={(lastAudit) => updateWorkspace({ lastAudit })}
            />
          )}

          {activeTab === 'governance' && (
            <GovernanceView
              mandate={workspace.mandate}
              governance={workspace.governance}
              taxProfile={workspace.taxProfile}
              aumUsdM={workspace.mandate.aumUsdM}
              onUpdateGovernance={(governance) => updateWorkspace({ governance })}
              onUpdateTaxProfile={(taxProfile) => updateWorkspace({ taxProfile })}
            />
          )}

          {activeTab === 'deck' && (
            <DeckStudioView
              workspace={workspace}
              onUpdateSlides={(slides) => updateWorkspace({ slides })}
            />
          )}

          {activeTab === 'judges' && (
            <JudgeRedTeamView
              workspace={workspace}
              onSaveAudit={(lastAudit) => updateWorkspace({ lastAudit })}
              onUpdateQaHistory={(qaHistory) => updateWorkspace({ qaHistory })}
            />
          )}
        </main>
      </div>
    </div>
  );
}
