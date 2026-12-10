import type {
  JCurveResult,
  MonteCarloResult,
  StressScenarioResult,
} from '../types/case';

export function MonteCarloFanChart({
  data,
  startAumUsdM,
}: {
  data: MonteCarloResult;
  startAumUsdM: number;
}) {
  const width = 760;
  const height = 270;
  const pad = { top: 20, right: 24, bottom: 34, left: 56 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;

  const points = data.points;
  const maxYear = points[points.length - 1]?.year || 30;
  const maxVal = Math.max(
    startAumUsdM * 1.4,
    ...points.map((p) => Math.max(p.p90, p.unstructuredP50)),
  );
  const yMax = Math.ceil(maxVal / 50) * 50;

  const x = (yr: number) => pad.left + (yr / maxYear) * innerW;
  const y = (val: number) => pad.top + innerH - (Math.max(0, val) / yMax) * innerH;

  const bandPath = (upperKey: 'p90' | 'p75', lowerKey: 'p10' | 'p25') => {
    const top = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(p.year).toFixed(1)},${y(p[upperKey]).toFixed(1)}`).join(' ');
    const bottom = [...points]
      .reverse()
      .map((p) => `L${x(p.year).toFixed(1)},${y(p[lowerKey]).toFixed(1)}`)
      .join(' ');
    return `${top} ${bottom} Z`;
  };

  const linePath = (key: 'p50' | 'unstructuredP50') =>
    points
      .map((p, i) => `${i === 0 ? 'M' : 'L'}${x(p.year).toFixed(1)},${y(p[key]).toFixed(1)}`)
      .join(' ');

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(yMax * f));
  const xTicks = [0, 5, 10, 15, 20, 25, maxYear].filter((v, i, arr) => v <= maxYear && arr.indexOf(v) === i);

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto min-w-[540px]"
        role="img"
        aria-label="30-Year Monte Carlo Real Wealth Projection Fan Chart"
      >
        {/* Horizontal gridlines */}
        {yTicks.map((tick) => (
          <g key={tick}>
            <line
              x1={pad.left}
              y1={y(tick)}
              x2={width - pad.right}
              y2={y(tick)}
              stroke="#E2E8F0"
              strokeWidth={1}
            />
            <text
              x={pad.left - 10}
              y={y(tick) + 4}
              textAnchor="end"
              className="fill-slate-500 text-[11px] font-mono"
            >
              ${tick}M
            </text>
          </g>
        ))}

        {/* Starting AUM real purchasing power baseline */}
        <line
          x1={pad.left}
          y1={y(startAumUsdM)}
          x2={width - pad.right}
          y2={y(startAumUsdM)}
          stroke="#94A3B8"
          strokeDasharray="4 4"
          strokeWidth={1}
        />

        {/* Confidence Bands */}
        <path d={bandPath('p90', 'p10')} fill="#0B2545" fillOpacity={0.08} />
        <path d={bandPath('p75', 'p25')} fill="#0B2545" fillOpacity={0.14} />

        {/* Unstructured Taxable P50 */}
        <path
          d={linePath('unstructuredP50')}
          fill="none"
          stroke="#9A6B2F"
          strokeWidth={2}
          strokeDasharray="6 4"
        />

        {/* Structured Family Office P50 */}
        <path d={linePath('p50')} fill="none" stroke="#0B2545" strokeWidth={2.5} />

        {/* X Axis labels */}
        {xTicks.map((yr) => (
          <text
            key={yr}
            x={x(yr)}
            y={height - 10}
            textAnchor="middle"
            className="fill-slate-500 text-[11px] font-mono"
          >
            Yr {yr}
          </text>
        ))}
      </svg>

      <div className="flex flex-wrap items-center gap-6 mt-2 text-xs text-slate-600">
        <span className="inline-flex items-center gap-2">
          <span className="w-4 h-0.5 bg-[#0B2545] inline-block" />
          Structured Family Office Median (P50)
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="w-4 h-0.5 border-t-2 border-dashed border-[#9A6B2F] inline-block" />
          Unstructured Taxable Median (P50)
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="w-3 h-3 bg-[#0B2545]/15 inline-block" />
          P10–P90 Real Purchasing Power Band
        </span>
      </div>
    </div>
  );
}

export function JCurveChart({ data }: { data: JCurveResult }) {
  const width = 760;
  const height = 250;
  const pad = { top: 20, right: 24, bottom: 34, left: 56 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;

  const pts = data.points;
  const maxPos = Math.max(
    10,
    ...pts.map((p) => Math.max(p.distributionsUsdM, p.cumulativeNetUsdM)),
  );
  const maxNeg = Math.min(
    -10,
    ...pts.map((p) => Math.min(-p.capitalCallsUsdM, p.cumulativeNetUsdM)),
  );
  const yMax = Math.ceil(maxPos / 10) * 10;
  const yMin = Math.floor(maxNeg / 10) * 10;
  const range = Math.max(1, yMax - yMin);

  const y = (val: number) => pad.top + ((yMax - val) / range) * innerH;
  const zeroY = y(0);
  const stepX = innerW / Math.max(1, pts.length);

  const cumLine = pts
    .map((p, i) => {
      const cx = pad.left + i * stepX + stepX / 2;
      return `${i === 0 ? 'M' : 'L'}${cx.toFixed(1)},${y(p.cumulativeNetUsdM).toFixed(1)}`;
    })
    .join(' ');

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto min-w-[540px]"
        role="img"
        aria-label="Private Markets 10-Year J-Curve Cash Flow and Commitment Pacing Chart"
      >
        {[yMax, 0, yMin].map((tick) => (
          <g key={tick}>
            <line
              x1={pad.left}
              y1={y(tick)}
              x2={width - pad.right}
              y2={y(tick)}
              stroke={tick === 0 ? '#64748B' : '#E2E8F0'}
              strokeWidth={tick === 0 ? 1.25 : 1}
            />
            <text
              x={pad.left - 10}
              y={y(tick) + 4}
              textAnchor="end"
              className="fill-slate-500 text-[11px] font-mono"
            >
              {tick >= 0 ? `$${tick}M` : `-$${Math.abs(tick)}M`}
            </text>
          </g>
        ))}

        {pts.map((p, i) => {
          const cx = pad.left + i * stepX + stepX / 2;
          const barW = Math.min(18, stepX * 0.28);
          const distH = Math.abs(zeroY - y(p.distributionsUsdM));
          const callH = Math.abs(y(-p.capitalCallsUsdM) - zeroY);

          return (
            <g key={p.year}>
              {/* Distributions bar (positive) */}
              <rect
                x={cx - barW - 1}
                y={y(p.distributionsUsdM)}
                width={barW}
                height={distH}
                fill="#0F766E"
                fillOpacity={0.85}
              />
              {/* Capital Calls bar (negative) */}
              <rect
                x={cx + 1}
                y={zeroY}
                width={barW}
                height={callH}
                fill="#9A6B2F"
                fillOpacity={0.75}
              />
              <text
                x={cx}
                y={height - 10}
                textAnchor="middle"
                className="fill-slate-500 text-[11px] font-mono"
              >
                Yr {p.year}
              </text>
            </g>
          );
        })}

        {/* Cumulative J-Curve Line */}
        <path d={cumLine} fill="none" stroke="#0B2545" strokeWidth={2.5} />
        {pts.map((p, i) => {
          const cx = pad.left + i * stepX + stepX / 2;
          return <circle key={p.year} cx={cx} cy={y(p.cumulativeNetUsdM)} r={3.5} fill="#0B2545" />;
        })}
      </svg>

      <div className="flex flex-wrap items-center gap-6 mt-2 text-xs text-slate-600">
        <span className="inline-flex items-center gap-2">
          <span className="w-3 h-3 bg-[#0F766E] inline-block" />
          Annual Distributions ($M)
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="w-3 h-3 bg-[#9A6B2F]/80 inline-block" />
          Annual Capital Calls ($M)
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="w-4 h-0.5 bg-[#0B2545] inline-block" />
          Cumulative Net Cash Flow (J-Curve)
        </span>
      </div>
    </div>
  );
}

export function StressComparisonChart({ results }: { results: StressScenarioResult[] }) {
  const maxAbs = Math.max(
    0.25,
    ...results.map((r) => Math.max(Math.abs(r.portfolioReturn), Math.abs(r.benchmark6040Return))),
  );

  return (
    <div className="space-y-4">
      {results.map((s) => {
        const portPct = (s.portfolioReturn * 100).toFixed(1);
        const benchPct = (s.benchmark6040Return * 100).toFixed(1);
        const portWidth = Math.min(100, (Math.abs(s.portfolioReturn) / maxAbs) * 100);
        const benchWidth = Math.min(100, (Math.abs(s.benchmark6040Return) / maxAbs) * 100);

        return (
          <div key={s.id} className="pb-4 border-b border-slate-200 last:border-b-0 last:pb-0">
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
              <div>
                <p className="text-sm font-semibold text-slate-900">{s.name}</p>
                <p className="text-xs text-slate-500">{s.macroContext}</p>
              </div>
              <div className="text-xs font-mono tabular-nums text-slate-700">
                Alpha vs 60/40:{' '}
                <span
                  className={
                    s.outperformanceBps >= 0
                      ? 'font-semibold text-emerald-700'
                      : 'font-semibold text-red-700'
                  }
                >
                  {s.outperformanceBps >= 0 ? '+' : ''}
                  {s.outperformanceBps} bps
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div>
                <div className="flex justify-between mb-1 font-mono tabular-nums">
                  <span className="text-slate-600">Your Architecture</span>
                  <span
                    className={
                      s.portfolioReturn >= 0
                        ? 'font-semibold text-emerald-700'
                        : 'font-semibold text-red-700'
                    }
                  >
                    {s.portfolioReturn >= 0 ? '+' : ''}
                    {portPct}% ({s.dollarImpactUsdM < 0 ? `-$${Math.abs(s.dollarImpactUsdM).toFixed(1)}M` : `+$${s.dollarImpactUsdM.toFixed(1)}M`})
                  </span>
                </div>
                <div className="h-2 bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full ${s.portfolioReturn >= 0 ? 'bg-[#0F766E]' : 'bg-[#0B2545]'}`}
                    style={{ width: `${portWidth}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-1 font-mono tabular-nums">
                  <span className="text-slate-500">60/40 Benchmark</span>
                  <span className="text-slate-700">
                    {s.benchmark6040Return >= 0 ? '+' : ''}
                    {benchPct}%
                  </span>
                </div>
                <div className="h-2 bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-slate-400"
                    style={{ width: `${benchWidth}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
