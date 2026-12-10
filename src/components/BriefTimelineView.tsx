import { useState } from 'react';
import { ArrowUpRight, Sparkles, Loader2, AlertCircle, Check } from 'lucide-react';
import {
  COMPETITION_MILESTONES,
  FOAHK_2027_JUDGES,
  FOAHK_2027_MENTORS,
  FOAHK_2027_META,
} from '../data/foahk2027';
import type { ClientMandate, WorkspaceTab } from '../types/case';

interface BriefTimelineViewProps {
  mandate: ClientMandate;
  onUpdateMandate: (next: ClientMandate) => void;
  onNavigate: (tab: WorkspaceTab) => void;
}

export function BriefTimelineView({
  mandate,
  onUpdateMandate,
  onNavigate,
}: BriefTimelineViewProps) {
  const [parsing, setParsing] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);
  const [parseSuccess, setParseSuccess] = useState<string | null>(null);

  const totalNetWorth = mandate.aumUsdM + mandate.operatingBusinessUsdM;
  const operatingSharePct =
    totalNetWorth > 0 ? ((mandate.operatingBusinessUsdM / totalNetWorth) * 100).toFixed(1) : '0.0';
  const annualSpendUsdM = ((mandate.aumUsdM * mandate.annualDistributionPct) / 100).toFixed(2);

  async function handleParseBrief() {
    if (!mandate.rawBriefText || mandate.rawBriefText.trim().length < 20) {
      setParseError('Paste at least 20 characters of your FOAHK Round 1 or Round 2 case brief first.');
      return;
    }
    setParsing(true);
    setParseError(null);
    setParseSuccess(null);
    try {
      const res = await fetch('/api/harness/parse-brief', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rawBriefText: mandate.rawBriefText }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to parse case brief.');
      }
      onUpdateMandate({
        ...mandate,
        ...data.mandate,
        rawBriefText: mandate.rawBriefText,
      });
      setParseSuccess(`Mandate parameters extracted using ${data.modelUsed}.`);
    } catch (err) {
      setParseError(err instanceof Error ? err.message : 'Unable to parse brief.');
    } finally {
      setParsing(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Executive Dossier Header */}
      <section className="bg-white border border-slate-200 p-6 lg:p-8">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
          <div className="max-w-3xl">
            <p className="text-xs font-medium text-[#9A6B2F] tracking-wide mb-2">
              {FOAHK_2027_META.title} · {FOAHK_2027_META.finalVenue}
            </p>
            <h1 className="text-2xl lg:text-3xl font-semibold text-[#0B2545] leading-tight mb-3">
              {FOAHK_2027_META.themeTitle}
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              {FOAHK_2027_META.themeDescription}
            </p>
          </div>
          <div className="flex flex-wrap lg:flex-col items-start lg:items-end gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('quant')}
              className="px-4 py-2.5 bg-[#0B2545] text-white text-xs font-semibold hover:bg-[#133863] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Open Quant &amp; Portfolio Lab
            </button>
            <a
              href={FOAHK_2027_META.officialUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-[#0B2545] underline underline-offset-4 whitespace-nowrap"
            >
              Official FOAHK 2027 Page
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Official Timeline Strip */}
        <div className="mt-8 pt-6 border-t border-slate-200">
          <h2 className="text-sm font-semibold text-slate-900 mb-4 font-sans">
            Official 2026–2027 Competition Schedule (HKT / SGT)
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {COMPETITION_MILESTONES.map((m, idx) => (
              <div
                key={m.id}
                className="pt-3 border-t-2 border-slate-200 first:border-t-[#9A6B2F] flex flex-col justify-between"
              >
                <div>
                  <p className="text-xs font-mono tabular-nums text-[#9A6B2F] mb-1">
                    0{idx + 1}. {m.dateLabel}
                  </p>
                  <p className="text-sm font-semibold text-slate-900 mb-1">{m.phase}</p>
                  <p className="text-xs text-slate-600 leading-relaxed">{m.deliverable}</p>
                </div>
                <p className="text-[11px] text-slate-500 mt-2 leading-snug">{m.strategicFocus}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Client Case Mandate Ingestion & Balance Sheet Parameters */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 bg-white border border-slate-200 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-lg font-semibold text-[#0B2545]">Client Case Mandate Parameters</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                All quantitative engines, AI agents, and judge prompts read directly from these parameters.
              </p>
            </div>
            <div className="text-xs font-mono tabular-nums text-slate-600">
              Total Net Worth: <strong className="text-slate-900">${totalNetWorth}M</strong> · Operating Share:{' '}
              <strong className="text-slate-900">{operatingSharePct}%</strong>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="family-name" className="block text-xs font-medium text-slate-700 mb-1">
                Family / Client Name
              </label>
              <input
                id="family-name"
                type="text"
                value={mandate.familyName}
                onChange={(e) => onUpdateMandate({ ...mandate, familyName: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 bg-white focus:outline-none focus:border-[#0B2545]"
              />
            </div>

            <div>
              <label htmlFor="aum-usd" className="block text-xs font-medium text-slate-700 mb-1">
                Investable Liquid AUM ($M USD)
              </label>
              <input
                id="aum-usd"
                type="number"
                min={10}
                max={10000}
                value={mandate.aumUsdM}
                onChange={(e) =>
                  onUpdateMandate({ ...mandate, aumUsdM: Math.max(10, Number(e.target.value) || 0) })
                }
                className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 bg-white focus:outline-none focus:border-[#0B2545]"
              />
            </div>

            <div>
              <label htmlFor="op-biz-usd" className="block text-xs font-medium text-slate-700 mb-1">
                Operating Business Value ($M USD)
              </label>
              <input
                id="op-biz-usd"
                type="number"
                min={0}
                max={10000}
                value={mandate.operatingBusinessUsdM}
                onChange={(e) =>
                  onUpdateMandate({
                    ...mandate,
                    operatingBusinessUsdM: Math.max(0, Number(e.target.value) || 0),
                  })
                }
                className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 bg-white focus:outline-none focus:border-[#0B2545]"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="op-sector" className="block text-xs font-medium text-slate-700 mb-1">
                Operating Business Sector (Concentration Risk Anchor)
              </label>
              <input
                id="op-sector"
                type="text"
                value={mandate.operatingSector}
                onChange={(e) => onUpdateMandate({ ...mandate, operatingSector: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 bg-white focus:outline-none focus:border-[#0B2545]"
              />
            </div>

            <div>
              <label htmlFor="dist-pct" className="block text-xs font-medium text-slate-700 mb-1">
                Annual Real Distribution (% · ${annualSpendUsdM}M/yr)
              </label>
              <input
                id="dist-pct"
                type="number"
                step={0.1}
                min={0}
                max={10}
                value={mandate.annualDistributionPct}
                onChange={(e) =>
                  onUpdateMandate({
                    ...mandate,
                    annualDistributionPct: Math.max(0, Number(e.target.value) || 0),
                  })
                }
                className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 bg-white focus:outline-none focus:border-[#0B2545]"
              />
            </div>

            <div>
              <label htmlFor="inflation-pct" className="block text-xs font-medium text-slate-700 mb-1">
                Base Inflation Assumption (%)
              </label>
              <input
                id="inflation-pct"
                type="number"
                step={0.1}
                min={0}
                max={10}
                value={mandate.inflationAssumptionPct}
                onChange={(e) =>
                  onUpdateMandate({
                    ...mandate,
                    inflationAssumptionPct: Math.max(0, Number(e.target.value) || 0),
                  })
                }
                className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 bg-white focus:outline-none focus:border-[#0B2545]"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="tax-jurisdiction" className="block text-xs font-medium text-slate-700 mb-1">
                Tax Residencies &amp; Cross-Border Heirs
              </label>
              <input
                id="tax-jurisdiction"
                type="text"
                value={mandate.taxJurisdiction}
                onChange={(e) => onUpdateMandate({ ...mandate, taxJurisdiction: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 bg-white focus:outline-none focus:border-[#0B2545]"
              />
            </div>
          </div>
        </div>

        {/* AI Case Brief Parser */}
        <div className="xl:col-span-5 bg-white border border-slate-200 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <h2 className="text-lg font-semibold text-[#0B2545]">Case Brief Ingestion</h2>
              <span className="text-xs font-mono text-slate-500">gemini-3.5-flash-lite</span>
            </div>
            <p className="text-xs text-slate-600 mb-3 leading-relaxed">
              When FOAHK releases the Round 1 (16 Dec) or Round 2 (14 Jan) PDF prompt, paste the case
              text below to extract AUM, family tree, tax residencies, and constraints automatically.
            </p>
            <label htmlFor="raw-brief-textarea" className="sr-only">
              Raw FOAHK Case Brief Text
            </label>
            <textarea
              id="raw-brief-textarea"
              rows={9}
              value={mandate.rawBriefText}
              onChange={(e) => onUpdateMandate({ ...mandate, rawBriefText: e.target.value })}
              placeholder="Paste the official FOAHK 2027 Round 1 or Round 2 case brief here..."
              className="w-full p-3 text-xs leading-relaxed border border-slate-300 bg-slate-50 focus:bg-white focus:outline-none focus:border-[#0B2545]"
            />
          </div>

          <div className="mt-4 space-y-2">
            {parseError && (
              <div className="flex items-start gap-2 p-2.5 text-xs text-red-800 bg-red-50 border border-red-200">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{parseError}</span>
              </div>
            )}
            {parseSuccess && (
              <div className="flex items-start gap-2 p-2.5 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200">
                <Check className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{parseSuccess}</span>
              </div>
            )}
            <button
              type="button"
              onClick={handleParseBrief}
              disabled={parsing}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#0B2545] text-white text-xs font-semibold hover:bg-[#133863] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {parsing ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                  Extracting Mandate Parameters...
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  Extract Structured Mandate with AI
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* Official Judging Panel & Mentors Directory */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 bg-white border border-slate-200 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-lg font-semibold text-[#0B2545]">
                Confirmed FOAHK 2027 Judging Panel
              </h2>
              <p className="text-xs text-slate-500">
                Tailor your slides and Q&amp;A defense directly to each judge&apos;s institutional mandate.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('judges')}
              className="text-xs font-semibold text-[#0B2545] hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
            >
              Launch Panel Q&amp;A Simulator →
            </button>
          </div>

          <div className="divide-y divide-slate-200">
            {FOAHK_2027_JUDGES.map((judge) => (
              <div key={judge.id} className="py-3.5 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-sm font-semibold text-slate-900">
                    {judge.name}{' '}
                    <span className="font-normal text-slate-500">
                      · {judge.title}, {judge.organization}
                    </span>
                  </p>
                </div>
                <p className="text-xs font-medium text-[#9A6B2F] mt-0.5">{judge.lens}</p>
                <p className="text-xs text-slate-600 mt-1">
                  Key probes: {judge.grillingFocus.join(' · ')}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="xl:col-span-5 bg-white border border-slate-200 p-6">
          <h2 className="text-lg font-semibold text-[#0B2545] mb-1">
            Round 2 Industry Mentors &amp; Prizes
          </h2>
          <p className="text-xs text-slate-500 mb-4">
            Shortlisted Round 2 teams receive 1-on-1 consulting with these APAC asset management leaders.
          </p>

          <div className="divide-y divide-slate-200">
            {FOAHK_2027_MENTORS.map((m) => (
              <div key={m.name} className="py-2.5 first:pt-0">
                <p className="text-sm font-semibold text-slate-900">
                  {m.name}{' '}
                  <span className="font-normal text-slate-500">· {m.organization}</span>
                </p>
                <p className="text-xs text-slate-600">
                  {m.title} — {m.specialty}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-5 pt-4 border-t border-slate-200">
            <p className="text-xs font-semibold text-slate-900 mb-2">Competition Awards</p>
            <ul className="space-y-1.5 text-xs text-slate-600 list-disc pl-4">
              {FOAHK_2027_META.prizes.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
