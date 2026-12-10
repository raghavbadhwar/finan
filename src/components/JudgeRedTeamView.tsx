import { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Play,
  RotateCcw,
  Scale,
  Send,
  Volume2,
  XCircle,
} from 'lucide-react';
import { FOAHK_2027_JUDGES } from '../data/foahk2027';
import { buildWorkspaceSummaryText } from '../lib/workspaceExport';
import type { DecisionsAuditResult, JudgeQaTurn, WorkspaceState } from '../types/case';

interface JudgeRedTeamViewProps {
  workspace: WorkspaceState;
  onSaveAudit: (audit: DecisionsAuditResult) => void;
  onUpdateQaHistory: (history: JudgeQaTurn[]) => void;
}

export function JudgeRedTeamView({
  workspace,
  onSaveAudit,
  onUpdateQaHistory,
}: JudgeRedTeamViewProps) {
  // Decisions API calibrated rubric audit state
  const [auditing, setAuditing] = useState(false);
  const [auditError, setAuditError] = useState<string | null>(null);

  // Boardroom Q&A simulator state
  const [selectedJudgeId, setSelectedJudgeId] = useState<string>(FOAHK_2027_JUDGES[0].id);
  const [asking, setAsking] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [qaError, setQaError] = useState<string | null>(null);
  const [draftAnswer, setDraftAnswer] = useState('');
  const [speakingTurnId, setSpeakingTurnId] = useState<string | null>(null);

  // 10-minute Q&A countdown timer (600 seconds)
  const [secondsLeft, setSecondsLeft] = useState(600);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const selectedJudge =
    FOAHK_2027_JUDGES.find((j) => j.id === selectedJudgeId) || FOAHK_2027_JUDGES[0];
  const latestPendingTurn = workspace.qaHistory.find((t) => !t.critique) || null;

  async function handleRunRubricAudit() {
    setAuditing(true);
    setAuditError(null);
    try {
      const workspaceSnapshot = buildWorkspaceSummaryText(workspace);
      const res = await fetch('/api/harness/audit-rubric', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ workspaceSnapshot }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Rubric audit failed.');
      }
      onSaveAudit(data.audit);
    } catch (err) {
      setAuditError(err instanceof Error ? err.message : 'Unable to complete rubric audit.');
    } finally {
      setAuditing(false);
    }
  }

  async function handleAskQuestion() {
    setAsking(true);
    setQaError(null);
    try {
      const workspaceSummary = buildWorkspaceSummaryText(workspace);
      const res = await fetch('/api/harness/judge-qa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'ask',
          judgeId: selectedJudgeId,
          workspaceSummary,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Unable to generate judge question.');
      }
      const turn: JudgeQaTurn = {
        id: `qa_${Date.now()}`,
        judgeId: data.judgeId,
        judgeName: data.judgeName,
        judgeFirm: data.judgeFirm,
        question: data.question,
        timestamp: new Date().toISOString(),
      };
      onUpdateQaHistory([turn, ...workspace.qaHistory]);
      setDraftAnswer('');
      if (!timerRunning) setTimerRunning(true);
    } catch (err) {
      setQaError(err instanceof Error ? err.message : 'Failed to request question.');
    } finally {
      setAsking(false);
    }
  }

  async function handleSubmitDefense(turn: JudgeQaTurn) {
    if (draftAnswer.trim().length < 5) {
      setQaError('Write your oral defense response before submitting for panel critique.');
      return;
    }
    setEvaluating(true);
    setQaError(null);
    try {
      const workspaceSummary = buildWorkspaceSummaryText(workspace);
      const res = await fetch('/api/harness/judge-qa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'evaluate',
          judgeId: turn.judgeId,
          workspaceSummary,
          question: turn.question,
          userAnswer: draftAnswer,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Unable to evaluate defense.');
      }
      const updated = workspace.qaHistory.map((item) =>
        item.id === turn.id
          ? {
              ...item,
              userAnswer: draftAnswer,
              critique: data.critique,
              scoreOutOf10: data.scoreOutOf10,
              followUpProbe: data.followUpProbe,
            }
          : item,
      );
      onUpdateQaHistory(updated);
      setDraftAnswer('');
    } catch (err) {
      setQaError(err instanceof Error ? err.message : 'Defense evaluation failed.');
    } finally {
      setEvaluating(false);
    }
  }

  async function handlePlayJudgeVoice(turn: JudgeQaTurn) {
    setSpeakingTurnId(turn.id);
    setQaError(null);
    try {
      const res = await fetch('/api/harness/judge-voice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ judgeId: turn.judgeId, text: turn.question }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Speech synthesis failed.');
      }
      const audio = new Audio(`data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`);
      await audio.play();
    } catch (err) {
      setQaError(err instanceof Error ? err.message : 'Unable to play judge audio.');
    } finally {
      setSpeakingTurnId(null);
    }
  }

  const audit = workspace.lastAudit;

  return (
    <div className="space-y-6">
      {/* Calibrated Rubric Audit (Gemini Decisions API) */}
      <section className="bg-white border border-slate-200 p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-5 border-b border-slate-200">
          <div>
            <p className="text-xs font-mono text-[#9A6B2F] mb-1">
              Calibrated Rubric Scoring · gemini-decision-1 (Decisions API)
            </p>
            <h1 className="text-2xl font-semibold text-[#0B2545]">
              FOAHK 2027 Judging Rubric Audit &amp; Compliance Gates
            </h1>
            <p className="text-xs text-slate-600 mt-1 max-w-2xl">
              Evaluates your live portfolio, stress tests, HK FIHV governance, and 15-minute deck
              using zero-output-token calibrated probability scoring across 6 weighted rubric criteria
              and 5 binary pass/fail institutional gates.
            </p>
          </div>
          <button
            type="button"
            onClick={handleRunRubricAudit}
            disabled={auditing}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#0B2545] text-white text-xs font-semibold hover:bg-[#133863] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {auditing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                Running Calibrated Audit...
              </>
            ) : (
              <>
                <Scale className="w-4 h-4" aria-hidden="true" />
                Run Calibrated Rubric Audit
              </>
            )}
          </button>
        </div>

        {auditError && (
          <div className="mt-4 flex items-start gap-2 p-3 text-xs text-red-800 bg-red-50 border border-red-200">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{auditError}</span>
          </div>
        )}

        {!audit ? (
          <div className="mt-5 py-10 text-center border border-dashed border-slate-300 px-6">
            <p className="text-sm font-semibold text-slate-800">No calibrated rubric audit run yet</p>
            <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
              Click &ldquo;Run Calibrated Rubric Audit&rdquo; above to score your live workspace
              against the 6 FOAHK 2027 criteria and 5 compliance gates via gemini-decision-1.
            </p>
          </div>
        ) : (
          <div className="mt-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-200 pb-5 border-b border-slate-200">
              <div className="pr-4 pb-3 md:pb-0">
                <p className="text-xs text-slate-500">Calibrated Composite Score</p>
                <p className="text-3xl font-semibold font-mono tabular-nums text-[#0B2545] mt-1">
                  {audit.overallWeightedScore.toFixed(1)} / 100
                </p>
                <p className="text-xs text-slate-500 font-mono mt-0.5">
                  Model: {audit.model}
                </p>
              </div>
              <div className="md:px-4 py-3 md:py-0">
                <p className="text-xs text-slate-500">Projected Competition Placement Tier</p>
                <p className="text-xl font-semibold text-[#0B2545] mt-1">
                  {audit.roundReadinessTier}
                </p>
                <p className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                  Classifier Confidence: {audit.tierConfidence}%
                </p>
              </div>
              <div className="md:pl-4 pt-3 md:pt-0">
                <p className="text-xs text-slate-500">Institutional Gates Passed</p>
                <p className="text-3xl font-semibold font-mono tabular-nums text-emerald-700 mt-1">
                  {audit.gates.filter((g) => g.passed).length} / {audit.gates.length}
                </p>
                <p className="text-xs text-slate-500 font-mono mt-0.5">
                  Audited {new Date(audit.timestamp).toLocaleTimeString()}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
              <div className="xl:col-span-7 space-y-3.5">
                <h2 className="text-sm font-semibold text-slate-900 font-sans">
                  6-Dimension Calibrated Rubric Breakdown
                </h2>
                {audit.criteria.map((c) => (
                  <div key={c.key}>
                    <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs mb-1">
                      <span className="font-medium text-slate-900">{c.label}</span>
                      <span className="font-mono tabular-nums text-slate-700">
                        <strong>{c.expectedScore.toFixed(1)}</strong> · {c.topLevelLabel} ({c.confidence}% conf)
                      </span>
                    </div>
                    <div className="h-2 bg-slate-100 overflow-hidden">
                      <div
                        className="h-full bg-[#0B2545]"
                        style={{ width: `${Math.min(100, c.expectedScore)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="xl:col-span-5">
                <h2 className="text-sm font-semibold text-slate-900 font-sans mb-3">
                  5 Hard Compliance Gates (P(Pass))
                </h2>
                <div className="divide-y divide-slate-200 border border-slate-200">
                  {audit.gates.map((g) => (
                    <div key={g.key} className="p-3 flex items-start justify-between gap-3 text-xs">
                      <div className="flex items-start gap-2">
                        {g.passed ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
                        ) : (
                          <XCircle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />
                        )}
                        <span className="text-slate-800 font-medium">{g.question}</span>
                      </div>
                      <span
                        className={`font-mono tabular-nums font-semibold shrink-0 ${
                          g.passed ? 'text-emerald-700' : 'text-red-700'
                        }`}
                      >
                        {g.probabilityYes}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Live 10-Min HKU iCube Boardroom Q&A Simulator */}
      <section className="bg-white border border-slate-200 p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-5 border-b border-slate-200 mb-6">
          <div>
            <p className="text-xs font-mono text-[#9A6B2F] mb-1">
              Boardroom Rehearsal · gemini-4-hydrogen + gemini-3.8-flash-lite-tts
            </p>
            <h2 className="text-xl font-semibold text-[#0B2545]">
              Live 10-Minute HKU iCube Judging Panel Q&amp;A Simulator
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-lg font-mono tabular-nums font-semibold text-[#0B2545]">
              {mins}:{secs}
            </span>
            <button
              type="button"
              onClick={() => setTimerRunning((v) => !v)}
              className="px-3 py-1.5 text-xs font-semibold border border-slate-300 bg-white text-slate-800 hover:border-[#0B2545] whitespace-nowrap cursor-pointer"
            >
              {timerRunning ? 'Pause Timer' : 'Start 10-Min Timer'}
            </button>
            <button
              type="button"
              aria-label="Reset 10-minute Q&A timer"
              onClick={() => {
                setTimerRunning(false);
                setSecondsLeft(600);
              }}
              className="p-2 border border-slate-300 text-slate-600 hover:text-slate-900 hover:border-[#0B2545] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Judge Persona Selector */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-6">
          {FOAHK_2027_JUDGES.map((judge) => {
            const active = judge.id === selectedJudgeId;
            return (
              <button
                key={judge.id}
                type="button"
                aria-label={`Select judge ${judge.name}, ${judge.organization}`}
                onClick={() => setSelectedJudgeId(judge.id)}
                className={`text-left p-3.5 border transition-colors cursor-pointer ${
                  active
                    ? 'border-[#0B2545] bg-[#0B2545]/[0.04]'
                    : 'border-slate-200 bg-white hover:border-slate-400'
                }`}
              >
                <p className="text-sm font-semibold text-slate-900">{judge.name}</p>
                <p className="text-xs text-slate-600 leading-snug mt-0.5">
                  {judge.title} · {judge.organization}
                </p>
                <p className="text-[11px] text-[#9A6B2F] mt-1.5 leading-snug">{judge.lens}</p>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <p className="text-xs text-slate-600">
            Selected Panelist: <strong className="text-slate-900">{selectedJudge.name}</strong> ({selectedJudge.organization})
          </p>
          <button
            type="button"
            onClick={handleAskQuestion}
            disabled={asking}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#0B2545] text-white text-xs font-semibold hover:bg-[#133863] disabled:opacity-60 whitespace-nowrap cursor-pointer"
          >
            {asking ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                Generating Judge Probe...
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                Ask Question as {selectedJudge.name}
              </>
            )}
          </button>
        </div>

        {qaError && (
          <div className="mb-4 flex items-start gap-2 p-3 text-xs text-red-800 bg-red-50 border border-red-200">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{qaError}</span>
          </div>
        )}

        {/* Active Unanswered Question Defense Box */}
        {latestPendingTurn && (
          <div className="mb-6 p-5 border border-[#0B2545] bg-slate-50 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold text-[#0B2545]">
                Active Question · {latestPendingTurn.judgeName} ({latestPendingTurn.judgeFirm})
              </p>
              <button
                type="button"
                onClick={() => handlePlayJudgeVoice(latestPendingTurn)}
                disabled={speakingTurnId === latestPendingTurn.id}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium border border-slate-300 bg-white text-slate-700 hover:border-[#0B2545] cursor-pointer"
              >
                {speakingTurnId === latestPendingTurn.id ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                Play Spoken Question
              </button>
            </div>
            <p className="text-sm font-medium text-slate-900 leading-relaxed">
              &ldquo;{latestPendingTurn.question}&rdquo;
            </p>
            <div>
              <label htmlFor="defense-answer" className="block text-xs font-medium text-slate-700 mb-1">
                Your Oral Defense Response
              </label>
              <textarea
                id="defense-answer"
                rows={4}
                value={draftAnswer}
                onChange={(e) => setDraftAnswer(e.target.value)}
                placeholder="Respond directly with numbers, liquidity coverage, statutory thresholds, or governance mechanics..."
                className="w-full p-3 text-xs leading-relaxed border border-slate-300 bg-white focus:outline-none focus:border-[#0B2545]"
              />
            </div>
            <button
              type="button"
              onClick={() => handleSubmitDefense(latestPendingTurn)}
              disabled={evaluating}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#0F766E] text-white text-xs font-semibold hover:bg-[#0D625B] disabled:opacity-60 cursor-pointer"
            >
              {evaluating ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                  Scoring Oral Defense...
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" aria-hidden="true" />
                  Submit Defense for Judge Critique
                </>
              )}
            </button>
          </div>
        )}

        {/* Q&A Transcript & Critiques */}
        <div className="space-y-4">
          {workspace.qaHistory.filter((t) => Boolean(t.critique)).length === 0 ? (
            <p className="text-xs text-slate-500">
              Completed Q&amp;A rounds, judge scores (1–10), and follow-up probes will appear here.
            </p>
          ) : (
            workspace.qaHistory
              .filter((t) => Boolean(t.critique))
              .map((turn) => (
                <article key={turn.id} className="border border-slate-200 p-4 space-y-2.5 text-xs">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-semibold text-slate-900">
                      {turn.judgeName} · <span className="font-normal text-slate-500">{turn.judgeFirm}</span>
                    </p>
                    <span className="font-mono tabular-nums font-semibold text-[#0B2545]">
                      Defense Score: {turn.scoreOutOf10?.toFixed(1)} / 10
                    </span>
                  </div>
                  <p className="text-slate-800 font-medium">&ldquo;{turn.question}&rdquo;</p>
                  <p className="text-slate-600 bg-slate-50 p-2.5 border border-slate-200">
                    <strong className="text-slate-800">Your Answer:</strong> {turn.userAnswer}
                  </p>
                  <p className="text-slate-700 leading-relaxed">
                    <strong className="text-[#0B2545]">Panel Critique:</strong> {turn.critique}
                  </p>
                  {turn.followUpProbe && (
                    <p className="text-[#9A6B2F] font-medium">
                      Follow-Up Press: &ldquo;{turn.followUpProbe}&rdquo;
                    </p>
                  )}
                </article>
              ))
          )}
        </div>
      </section>
    </div>
  );
}
