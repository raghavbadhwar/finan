import { DEFAULT_WORKSPACE } from '../data/foahk2027';
import type { WorkspaceState } from '../types/case';

const STORAGE_KEY = 'meridian_foahk_2027_workspace_v1';

export function loadWorkspace(): WorkspaceState {
  if (typeof window === 'undefined') return DEFAULT_WORKSPACE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_WORKSPACE;
    const parsed = JSON.parse(raw) as Partial<WorkspaceState>;
    return {
      ...DEFAULT_WORKSPACE,
      ...parsed,
      mandate: { ...DEFAULT_WORKSPACE.mandate, ...(parsed.mandate || {}) },
      weights: { ...DEFAULT_WORKSPACE.weights, ...(parsed.weights || {}) },
      governance: {
        ...DEFAULT_WORKSPACE.governance,
        ...(parsed.governance || {}),
        clauses: parsed.governance?.clauses || DEFAULT_WORKSPACE.governance.clauses,
      },
      taxProfile: {
        ...DEFAULT_WORKSPACE.taxProfile,
        ...(parsed.taxProfile || {}),
      },
      esgConfig: {
        ...DEFAULT_WORKSPACE.esgConfig,
        ...(parsed.esgConfig || {}),
      },
      slides: parsed.slides && parsed.slides.length > 0 ? parsed.slides : DEFAULT_WORKSPACE.slides,
      agentRuns: parsed.agentRuns || [],
      lastAudit: parsed.lastAudit || null,
      qaHistory: parsed.qaHistory || [],
    };
  } catch {
    return DEFAULT_WORKSPACE;
  }
}

export function saveWorkspace(state: WorkspaceState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function resetWorkspaceStorage(): WorkspaceState {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(STORAGE_KEY);
  }
  return { ...DEFAULT_WORKSPACE, lastSavedAt: new Date().toISOString() };
}
