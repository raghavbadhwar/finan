import { useState } from 'react';
import { Download, Eye, EyeOff, Plus, Trash2 } from 'lucide-react';
import {
  buildWorkspaceSummaryText,
  exportDeckAsPrintableHtml,
  triggerDownload,
} from '../lib/workspaceExport';
import type { DeckSlide, WorkspaceState } from '../types/case';

interface DeckStudioViewProps {
  workspace: WorkspaceState;
  onUpdateSlides: (slides: DeckSlide[]) => void;
}

export function DeckStudioView({ workspace, onUpdateSlides }: DeckStudioViewProps) {
  const [selectedId, setSelectedId] = useState<string>(workspace.slides[0]?.id || '');
  const [roundFilter, setRoundFilter] = useState<'All' | 'Round 1' | 'Round 2' | 'Both'>('All');
  const [previewMode, setPreviewMode] = useState(false);

  const totalMinutes = workspace.slides.reduce((acc, s) => acc + (s.speakerMinutes || 0), 0);
  const pacingStatus =
    totalMinutes > 15.0
      ? 'Over 15.0 min limit — trim speaker pacing'
      : totalMinutes < 12.5
        ? 'Under-paced (< 12.5 min) — deepen quantitative exhibits'
        : 'Optimal 15-minute HKU iCube pacing (leaves Q&A transition buffer)';

  const filteredSlides =
    roundFilter === 'All'
      ? workspace.slides
      : workspace.slides.filter((s) => s.round === roundFilter);

  const selectedSlide =
    workspace.slides.find((s) => s.id === selectedId) || workspace.slides[0] || null;

  function updateSlide(id: string, patch: Partial<DeckSlide>) {
    onUpdateSlides(workspace.slides.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  }

  function addSlide() {
    const nextNum = workspace.slides.length + 1;
    const created: DeckSlide = {
      id: `slide_${Date.now()}`,
      number: nextNum,
      round: 'Both',
      section: 'Appendix / Deep Dive',
      actionTitle: 'New Executive Exhibit Title',
      keyTakeaways: ['Add quantitative evidence point directly tied to client mandate.'],
      exhibitType: 'Data Table / Exhibit Specification',
      speakerMinutes: 1.0,
      speakerNotes: 'Key defense point for judging panel.',
    };
    onUpdateSlides([...workspace.slides, created]);
    setSelectedId(created.id);
  }

  function removeSlide(id: string) {
    if (workspace.slides.length <= 1) return;
    const remaining = workspace.slides
      .filter((s) => s.id !== id)
      .map((s, idx) => ({ ...s, number: idx + 1 }));
    onUpdateSlides(remaining);
    if (selectedId === id) {
      setSelectedId(remaining[0]?.id || '');
    }
  }

  return (
    <div className="space-y-6">
      {/* Header & Pacing Meter */}
      <section className="bg-white border border-slate-200 p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-5 border-b border-slate-200">
          <div>
            <h1 className="text-2xl font-semibold text-[#0B2545]">
              15-Minute Executive Pitch Deck Studio
            </h1>
            <p className="text-xs text-slate-600 mt-1">
              Architect Round 1 (Dec 23) and Round 2 / HKU iCube Final (Jan 27–29) slides with
              strict action titles, exhibit blueprints, and minute-by-minute speaker pacing.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setPreviewMode((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-slate-300 bg-white text-slate-800 hover:border-[#0B2545] whitespace-nowrap cursor-pointer"
            >
              {previewMode ? (
                <>
                  <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                  Exit Preview
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                  Preview Slides
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() =>
                triggerDownload(
                  'foahk-2027-pitch-deck.html',
                  exportDeckAsPrintableHtml(workspace),
                  'text/html',
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-[#0B2545] text-white hover:bg-[#133863] whitespace-nowrap cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              Export Printable Deck (HTML)
            </button>
            <button
              type="button"
              onClick={() =>
                triggerDownload(
                  'foahk-2027-case-memo.md',
                  buildWorkspaceSummaryText(workspace),
                  'text/markdown',
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-slate-300 bg-white text-slate-700 hover:border-[#0B2545] whitespace-nowrap cursor-pointer"
            >
              Export Markdown Brief
            </button>
          </div>
        </div>

        {/* 15-Minute Pacing Bar */}
        <div className="pt-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs mb-2">
            <span className="font-mono tabular-nums font-semibold text-slate-900">
              Total Presentation Time: {totalMinutes.toFixed(2)} / 15.00 min ({workspace.slides.length} slides)
            </span>
            <span
              className={`font-medium ${
                totalMinutes > 15.0
                  ? 'text-red-700'
                  : totalMinutes < 12.5
                    ? 'text-amber-700'
                    : 'text-emerald-700'
              }`}
            >
              {pacingStatus}
            </span>
          </div>
          <div className="h-2 w-full bg-slate-100 overflow-hidden">
            <div
              className={`h-full transition-all ${
                totalMinutes > 15.0 ? 'bg-red-600' : 'bg-[#0B2545]'
              }`}
              style={{ width: `${Math.min(100, (totalMinutes / 15) * 100)}%` }}
            />
          </div>
        </div>
      </section>

      {previewMode ? (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {workspace.slides.map((s) => (
            <article
              key={s.id}
              className="bg-white border border-slate-300 p-6 flex flex-col justify-between min-h-[280px]"
            >
              <div>
                <div className="flex items-center justify-between text-[11px] font-mono text-[#9A6B2F] mb-2">
                  <span>
                    SLIDE {String(s.number).padStart(2, '0')} · {s.section}
                  </span>
                  <span>
                    {s.round} · {s.speakerMinutes} min
                  </span>
                </div>
                <h2 className="text-lg font-semibold text-[#0B2545] leading-snug mb-3">
                  {s.actionTitle}
                </h2>
                <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-4">
                  {s.keyTakeaways.map((t, i) => (
                    <li key={i}>{t}</li>
                  ))}
                </ul>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-200 text-[11px] text-slate-500">
                <strong className="text-slate-700">Exhibit:</strong> {s.exhibitType}
              </div>
            </article>
          ))}
        </section>
      ) : (
        <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          {/* Left Slide List */}
          <div className="xl:col-span-5 bg-white border border-slate-200 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 mb-3">
              <div className="flex items-center gap-1 p-1 bg-slate-100">
                {(['All', 'Round 1', 'Round 2', 'Both'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRoundFilter(r)}
                    className={`px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      roundFilter === r
                        ? 'bg-white text-[#0B2545] shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={addSlide}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B2545] hover:underline whitespace-nowrap cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                Add Slide
              </button>
            </div>

            <div className="divide-y divide-slate-200 max-h-[600px] overflow-y-auto">
              {filteredSlides.map((slide) => {
                const active = selectedSlide?.id === slide.id;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => setSelectedId(slide.id)}
                    className={`w-full text-left py-3 px-3 transition-colors cursor-pointer ${
                      active ? 'bg-[#0B2545]/[0.05]' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums text-slate-500">
                      <span>
                        {String(slide.number).padStart(2, '0')} · {slide.section} · {slide.round}
                      </span>
                      <span>{slide.speakerMinutes}m</span>
                    </div>
                    <p
                      className={`text-xs mt-1 leading-snug ${
                        active ? 'font-semibold text-[#0B2545]' : 'font-medium text-slate-800'
                      }`}
                    >
                      {slide.actionTitle}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Slide Editor */}
          <div className="xl:col-span-7 bg-white border border-slate-200 p-6">
            {selectedSlide ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200">
                  <h2 className="text-lg font-semibold text-[#0B2545]">
                    Slide {String(selectedSlide.number).padStart(2, '0')} Editor
                  </h2>
                  <button
                    type="button"
                    onClick={() => removeSlide(selectedSlide.id)}
                    disabled={workspace.slides.length <= 1}
                    aria-label={`Delete Slide ${selectedSlide.number}`}
                    className="inline-flex items-center gap-1 text-xs font-medium text-red-700 hover:underline disabled:opacity-40 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    Delete Slide
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label htmlFor="slide-section" className="block text-xs font-medium text-slate-700 mb-1">
                      Section
                    </label>
                    <input
                      id="slide-section"
                      type="text"
                      value={selectedSlide.section}
                      onChange={(e) => updateSlide(selectedSlide.id, { section: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 bg-white focus:outline-none focus:border-[#0B2545]"
                    />
                  </div>
                  <div>
                    <label htmlFor="slide-round" className="block text-xs font-medium text-slate-700 mb-1">
                      Competition Round
                    </label>
                    <select
                      id="slide-round"
                      value={selectedSlide.round}
                      onChange={(e) =>
                        updateSlide(selectedSlide.id, {
                          round: e.target.value as DeckSlide['round'],
                        })
                      }
                      className="w-full px-3 py-2 text-xs border border-slate-300 bg-white focus:outline-none focus:border-[#0B2545]"
                    >
                      <option value="Round 1">Round 1 (Portfolio)</option>
                      <option value="Round 2">Round 2 (Governance)</option>
                      <option value="Both">Both / Final Pitch</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="slide-minutes" className="block text-xs font-medium text-slate-700 mb-1">
                      Speaker Time (Minutes)
                    </label>
                    <input
                      id="slide-minutes"
                      type="number"
                      step={0.25}
                      min={0.25}
                      max={5}
                      value={selectedSlide.speakerMinutes}
                      onChange={(e) =>
                        updateSlide(selectedSlide.id, {
                          speakerMinutes: Math.max(0.25, Number(e.target.value) || 0.5),
                        })
                      }
                      className="w-full px-3 py-2 text-xs font-mono tabular-nums border border-slate-300 bg-white focus:outline-none focus:border-[#0B2545]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="slide-title" className="block text-xs font-medium text-slate-700 mb-1">
                    Action Title (Headline Conclusion for Judges)
                  </label>
                  <input
                    id="slide-title"
                    type="text"
                    value={selectedSlide.actionTitle}
                    onChange={(e) => updateSlide(selectedSlide.id, { actionTitle: e.target.value })}
                    className="w-full px-3 py-2 text-sm font-medium border border-slate-300 bg-white focus:outline-none focus:border-[#0B2545]"
                  />
                </div>

                <div>
                  <label htmlFor="slide-takeaways" className="block text-xs font-medium text-slate-700 mb-1">
                    Key Evidence Takeaways (One bullet per line)
                  </label>
                  <textarea
                    id="slide-takeaways"
                    rows={5}
                    value={selectedSlide.keyTakeaways.join('\n')}
                    onChange={(e) =>
                      updateSlide(selectedSlide.id, {
                        keyTakeaways: e.target.value.split('\n').filter((l) => l.trim().length > 0),
                      })
                    }
                    className="w-full p-3 text-xs leading-relaxed border border-slate-300 bg-slate-50 focus:bg-white focus:outline-none focus:border-[#0B2545]"
                  />
                </div>

                <div>
                  <label htmlFor="slide-exhibit" className="block text-xs font-medium text-slate-700 mb-1">
                    Exhibit / Chart Specification
                  </label>
                  <input
                    id="slide-exhibit"
                    type="text"
                    value={selectedSlide.exhibitType}
                    onChange={(e) => updateSlide(selectedSlide.id, { exhibitType: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 bg-white focus:outline-none focus:border-[#0B2545]"
                  />
                </div>

                <div>
                  <label htmlFor="slide-notes" className="block text-xs font-medium text-slate-700 mb-1">
                    Speaker Delivery &amp; Q&amp;A Anticipation Notes
                  </label>
                  <textarea
                    id="slide-notes"
                    rows={3}
                    value={selectedSlide.speakerNotes}
                    onChange={(e) => updateSlide(selectedSlide.id, { speakerNotes: e.target.value })}
                    className="w-full p-3 text-xs leading-relaxed border border-slate-300 bg-slate-50 focus:bg-white focus:outline-none focus:border-[#0B2545]"
                  />
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500">Select a slide on the left to edit.</p>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
