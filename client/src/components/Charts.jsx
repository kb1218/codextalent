function ChartHeader({ eyebrow, title, subtitle, trailing }) {
  return (
    <div className="mb-5 flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <p className="section-kicker">{eyebrow}</p>
        <h3 className="mt-2 text-xl font-semibold tracking-tight text-slate-900">{title}</h3>
        {subtitle ? <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">{subtitle}</p> : null}
      </div>
      {trailing ? <div>{trailing}</div> : null}
    </div>
  );
}

export function BarChart({ title, subtitle, items = [] }) {
  const maxValue = Math.max(...items.map((item) => item.value), 100);

  return (
    <article className="card-surface h-full p-5 sm:p-6">
      <ChartHeader eyebrow="Comparison" title={title} subtitle={subtitle} />
      <div className="space-y-4">
        {items.map((item) => (
          <div key={item.label} className="grid gap-2 sm:grid-cols-[150px_minmax(0,1fr)_56px] sm:items-center sm:gap-4">
            <p className="text-sm font-medium text-slate-700">{item.label}</p>
            <div className="h-3 overflow-hidden rounded-full bg-slate-100">
              <div className="h-full rounded-full bg-gradient-to-r from-blue-600 to-cyan-500" style={{ width: `${(item.value / maxValue) * 100}%` }} />
            </div>
            <p className="text-right text-sm font-semibold text-slate-500">{item.value}</p>
          </div>
        ))}
      </div>
    </article>
  );
}

export function LineChart({ title, subtitle, items = [] }) {
  const width = 420;
  const height = 220;
  const left = 24;
  const right = width - 24;
  const top = 24;
  const bottom = 182;
  const usableWidth = right - left;
  const usableHeight = bottom - top;

  const points = items.map((item, index) => {
    const x = items.length === 1 ? width / 2 : left + (usableWidth / (items.length - 1)) * index;
    const y = bottom - (item.value / 100) * usableHeight;
    return { ...item, x, y };
  });

  const polyline = points.map((point) => `${point.x},${point.y}`).join(" ");
  const areaPath = points.length
    ? `M ${points[0].x} ${bottom} L ${points.map((point) => `${point.x} ${point.y}`).join(" L ")} L ${points[points.length - 1].x} ${bottom} Z`
    : "";

  return (
    <article className="card-surface h-full p-5 sm:p-6">
      <ChartHeader eyebrow="Trend" title={title} subtitle={subtitle} />
      <svg className="h-[240px] w-full" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={title}>
        {[0, 25, 50, 75, 100].map((value) => {
          const y = bottom - (value / 100) * usableHeight;
          return <line key={value} className="chart-grid-line" x1={left} y1={y} x2={right} y2={y} />;
        })}
        <path className="chart-area" d={areaPath} />
        <polyline className="chart-line" points={polyline} />
        {points.map((point) => (
          <g key={point.label}>
            <circle className="chart-point" cx={point.x} cy={point.y} r="5" />
            <text className="chart-label" x={point.x} y={204} textAnchor="middle">
              {point.label}
            </text>
          </g>
        ))}
      </svg>
    </article>
  );
}

export function RadialChart({ title, value, subtitle }) {
  const safeValue = Math.max(0, Math.min(100, value || 0));
  const circumference = 2 * Math.PI * 58;
  const dash = (safeValue / 100) * circumference;

  return (
    <article className="card-surface flex h-full flex-col p-5 sm:p-6">
      <ChartHeader eyebrow="Performance Index" title={title} subtitle={subtitle} />
      <div className="flex flex-1 items-center justify-center py-4">
        <div className="relative grid h-52 w-52 place-items-center">
          <svg viewBox="0 0 160 160" className="h-full w-full -rotate-90">
            <circle cx="80" cy="80" r="58" className="chart-ring-track" strokeWidth="14" fill="none" />
            <circle
              cx="80"
              cy="80"
              r="58"
              className="chart-ring-fill"
              strokeWidth="14"
              fill="none"
              strokeDasharray={`${dash} ${circumference - dash}`}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-[22%] grid place-items-center rounded-full border border-slate-200 bg-white text-center">
            <div>
              <span className="block text-sm font-medium text-slate-500">Score</span>
              <strong className="mt-1 block text-4xl font-semibold tracking-tight text-slate-900">{safeValue}</strong>
              <span className="text-sm font-medium text-slate-500">/100</span>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

export function SummaryCard({ title, items = [] }) {
  return (
    <article className="card-surface h-full p-5 sm:p-6">
      <ChartHeader eyebrow="Summary" title={title} />
      <ol className="space-y-3 text-sm leading-7 text-slate-600">
        {items.map((item, index) => (
          <li key={item} className="flex gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
            <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-semibold text-blue-700">{index + 1}</span>
            <span>{item}</span>
          </li>
        ))}
      </ol>
    </article>
  );
}
