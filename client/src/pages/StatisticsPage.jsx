import { useEffect, useMemo, useState } from "react";
import { analyticsApi, usersApi } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { years } from "../data/appConfig";

const barPalette = [
  "from-cyan-300 to-sky-500",
  "from-teal-300 to-cyan-500",
  "from-sky-300 to-blue-500",
  "from-blue-300 to-indigo-500",
  "from-violet-300 to-purple-500",
  "from-fuchsia-300 to-violet-500",
  "from-emerald-300 to-cyan-500",
];

function clamp(value, minimum = 0, maximum = 100) {
  return Math.max(minimum, Math.min(maximum, value));
}

function average(values) {
  if (!values.length) return 0;
  return Math.round(values.reduce((total, value) => total + value, 0) / values.length);
}

function buildMetricTiles(analytics) {
  return [
    {
      id: "overall",
      value: analytics.metrics.overallAverage,
      suffix: "/100",
      label: "overall score",
      detail: analytics.metrics.performanceBand,
    },
    {
      id: "reviews",
      value: analytics.metrics.assessmentCount,
      suffix: "",
      label: "faculty reviews",
      detail: `${analytics.metrics.facultyCount} faculty involved`,
    },
    {
      id: "strength",
      value: analytics.strength?.value ?? 0,
      suffix: "/100",
      label: "top skill score",
      detail: analytics.strength?.label || "Awaiting data",
    },
    {
      id: "focus",
      value: analytics.focus?.value ?? 0,
      suffix: "/100",
      label: "focus skill score",
      detail: analytics.focus?.label || "Awaiting data",
    },
  ];
}

function buildReviewTrend(analytics) {
  if (analytics.assessments.length > 1) {
    return analytics.assessments
      .slice()
      .reverse()
      .map((assessment, index) => ({
        label: `R${index + 1}`,
        value: assessment.average,
      }));
  }

  const academics = analytics.parameters.find((item) => item.id === "academics")?.value ?? 0;
  const analysis = average([
    analytics.parameters.find((item) => item.id === "criticalThinking")?.value ?? 0,
    analytics.parameters.find((item) => item.id === "problemSolving")?.value ?? 0,
  ]);
  const collaboration = average([
    analytics.parameters.find((item) => item.id === "teamwork")?.value ?? 0,
    analytics.parameters.find((item) => item.id === "communicationSkills")?.value ?? 0,
  ]);
  const leadership = analytics.parameters.find((item) => item.id === "leadership")?.value ?? 0;
  const technical = analytics.parameters.find((item) => item.id === "technicalSkills")?.value ?? 0;

  return [
    { label: "Acad", value: academics },
    { label: "Think", value: analysis },
    { label: "Team", value: collaboration },
    { label: "Lead", value: leadership },
    { label: "Tech", value: technical },
  ];
}

function buildFacultySpread(analytics) {
  if (analytics.assessments.length) {
    return analytics.assessments.map((assessment, index) => ({
      label: assessment.faculty?.name?.split(" ")[0] || `F${index + 1}`,
      value: assessment.average,
    }));
  }

  return analytics.parameters.slice(0, 4).map((item) => ({
    label: item.label.split(" ")[0],
    value: item.value,
  }));
}

function buildSkillFlow(analytics) {
  return analytics.parameters.map((item) => ({
    label: item.label.split(" ")[0],
    value: item.value,
  }));
}

function GlassBoardCard({ children, className = "" }) {
  return (
    <article className={`rounded-[30px] border border-slate-200/80 bg-white/72 p-5 shadow-[0_18px_45px_rgba(148,163,184,0.14)] backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:border-sky-200 hover:shadow-[0_24px_55px_rgba(125,211,252,0.18)] ${className}`}>
      {children}
    </article>
  );
}

function SectionHeader({ eyebrow, title, subtitle, trailing }) {
  return (
    <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-sky-700">{eyebrow}</p>
        <h3 className="mt-2 text-xl font-semibold tracking-tight text-slate-900">{title}</h3>
        {subtitle ? <p className="mt-2 max-w-md text-sm leading-6 text-slate-600">{subtitle}</p> : null}
      </div>
      {trailing ? <div className="shrink-0">{trailing}</div> : null}
    </div>
  );
}

function YearFilter({ year, setYear }) {
  return (
    <div className="flex flex-wrap gap-3 xl:justify-end">
      {years.map((entry) => (
        <button
          key={entry}
          type="button"
          className={`rounded-full px-4 py-2.5 text-sm font-semibold transition duration-200 hover:-translate-y-0.5 ${year === entry ? "bg-slate-900 text-white shadow-sm" : "border border-slate-200 bg-white/80 text-slate-700 shadow-sm hover:bg-white hover:shadow-md"}`}
          onClick={() => setYear(entry)}
        >
          {entry}
        </button>
      ))}
    </div>
  );
}

function StudentScroller({ students, selectedStudentId, onSelect }) {
  return (
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
      {students.map((student) => (
        <button
          key={student.id}
          type="button"
          className={`rounded-[24px] px-4 py-4 text-left transition duration-200 hover:-translate-y-0.5 hover:shadow-md ${selectedStudentId === student.id ? "bg-slate-900 text-white shadow-md" : "border border-slate-200 bg-white/90 text-slate-800 shadow-sm hover:bg-white"}`}
          onClick={() => onSelect(student.id)}
        >
          <p className={`text-sm font-semibold ${selectedStudentId === student.id ? "text-white" : "text-slate-900"}`}>{student.name}</p>
          <p className={`mt-1 text-sm ${selectedStudentId === student.id ? "text-slate-200" : "text-slate-500"}`}>{student.rollNo} • {student.year}</p>
        </button>
      ))}
    </div>
  );
}

function MetricTile({ tile, active, onClick }) {
  return (
    <button
      type="button"
      className={`flex min-h-[176px] flex-col justify-between rounded-[26px] border px-5 py-5 text-left shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg ${active ? "border-sky-200 bg-white/92" : "border-slate-200/80 bg-white/74"}`}
      onClick={onClick}
    >
      <div className="flex items-end gap-1.5 text-slate-900">
        <span className="text-4xl font-semibold tracking-tight sm:text-[2.5rem]">{tile.value}</span>
        <span className="pb-1 text-sm font-medium text-slate-500">{tile.suffix}</span>
      </div>
      <div className="mt-5"><p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-700">{tile.label}</p><p className="mt-2 text-sm text-slate-500">{tile.detail}</p></div>
    </button>
  );
}

function TrendChartCard({ title, subtitle, items, hoveredLabel, setHoveredLabel }) {
  const width = 520;
  const height = 260;
  const left = 24;
  const right = width - 24;
  const top = 24;
  const bottom = 210;
  const usableWidth = right - left;
  const usableHeight = bottom - top;

  const points = items.map((item, index) => {
    const x = items.length === 1 ? width / 2 : left + (usableWidth / (items.length - 1)) * index;
    const y = bottom - (clamp(item.value) / 100) * usableHeight;
    return { ...item, x, y };
  });

  const polyline = points.map((point) => `${point.x},${point.y}`).join(" ");
  const areaPath = points.length
    ? `M ${points[0].x} ${bottom} L ${points.map((point) => `${point.x} ${point.y}`).join(" L ")} L ${points[points.length - 1].x} ${bottom} Z`
    : "";

  const activePoint = points.find((point) => point.label === hoveredLabel) || points[points.length - 1];
  const gradientId = `${title.replace(/\s+/g, "-").toLowerCase()}-fill`;

  return (
    <GlassBoardCard className="h-full">
      <SectionHeader
        eyebrow="trend"
        title={title}
        subtitle={subtitle}
        trailing={activePoint ? <span className="rounded-full border border-slate-200 bg-white/90 px-3 py-1 text-sm font-semibold text-slate-700 shadow-sm">{activePoint.label}: {activePoint.value}/100</span> : null}
      />
      <svg className="h-[250px] w-full" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={title}>
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(103, 232, 249, 0.55)" />
            <stop offset="100%" stopColor="rgba(103, 232, 249, 0.08)" />
          </linearGradient>
        </defs>
        {[0, 25, 50, 75, 100].map((value) => {
          const y = bottom - (value / 100) * usableHeight;
          return <line key={value} x1={left} y1={y} x2={right} y2={y} stroke="rgba(148,163,184,0.18)" strokeWidth="1" />;
        })}
        <path d={areaPath} fill={`url(#${gradientId})`} />
        <polyline points={polyline} fill="none" stroke="rgba(103, 232, 249, 0.95)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        {points.map((point) => (
          <g key={point.label} onMouseEnter={() => setHoveredLabel(point.label)}>
            <circle cx={point.x} cy={point.y} r={hoveredLabel === point.label ? "6.5" : "5"} fill="white" stroke="rgba(34,197,246,0.95)" strokeWidth="3" className="transition-all duration-200" />
            <text x={point.x} y={236} textAnchor="middle" className="fill-slate-600 text-[12px]">{point.label}</text>
          </g>
        ))}
      </svg>
    </GlassBoardCard>
  );
}

function VerticalBarsCard({ title, subtitle, items, valueSuffix = "/100" }) {
  const [hoveredLabel, setHoveredLabel] = useState(items[0]?.label || "");
  const maxValue = Math.max(...items.map((item) => item.value), 100);
  const activeItem = items.find((item) => item.label === hoveredLabel) || items[0];

  return (
    <GlassBoardCard className="h-full">
      <SectionHeader
        eyebrow="comparison"
        title={title}
        subtitle={subtitle}
        trailing={activeItem ? <span className="rounded-full border border-slate-200 bg-white/90 px-3 py-1 text-sm font-semibold text-slate-700 shadow-sm">{activeItem.label}: {activeItem.value}{valueSuffix}</span> : null}
      />
      <div className="flex h-[250px] items-end gap-3 sm:gap-4">
        {items.map((item, index) => {
          const height = `${Math.max(18, (item.value / maxValue) * 100)}%`;
          return (
            <button
              key={item.label}
              type="button"
              className="group flex h-full flex-1 flex-col justify-end"
              onMouseEnter={() => setHoveredLabel(item.label)}
              onFocus={() => setHoveredLabel(item.label)}
            >
              <span className="mb-3 text-center text-xs font-semibold text-slate-500 opacity-0 transition duration-200 group-hover:opacity-100 group-focus:opacity-100">{item.value}{valueSuffix}</span>
              <span className="rounded-t-[18px] shadow-sm transition duration-300 group-hover:-translate-y-1 group-hover:shadow-lg" style={{ height }}>
                <span className={`block h-full w-full rounded-t-[18px] bg-gradient-to-b ${barPalette[index % barPalette.length]}`} />
              </span>
              <span className="mt-3 text-center text-xs font-medium text-slate-600">{item.label}</span>
            </button>
          );
        })}
      </div>
    </GlassBoardCard>
  );
}

function ProgressRing({ value, label, suffix = "%", ringTone = "#5eead4", size = 154, valueClassName = "text-4xl" }) {
  const safeValue = clamp(value);
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const dash = (safeValue / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="relative grid place-items-center" style={{ width: size, height: size }}>
        <svg viewBox="0 0 160 160" className="h-full w-full -rotate-90">
          <circle cx="80" cy="80" r={radius} stroke="rgba(226,232,240,0.95)" strokeWidth="14" fill="none" />
          <circle
            cx="80"
            cy="80"
            r={radius}
            stroke={ringTone}
            strokeWidth="14"
            fill="none"
            strokeDasharray={`${dash} ${circumference - dash}`}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute inset-[24%] grid place-items-center rounded-full border border-slate-200 bg-white/92 text-center shadow-sm backdrop-blur-sm">
          <div>
            <span className="block text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">{label}</span>
            <strong className={`mt-2 block font-semibold tracking-tight text-slate-900 ${valueClassName}`}>{safeValue}{suffix}</strong>
          </div>
        </div>
      </div>
    </div>
  );
}

function RadialMetricCard({ title, subtitle, value, suffix = "%", ringTone }) {
  return (
    <GlassBoardCard className="flex h-full flex-col justify-between">
      <SectionHeader eyebrow="score" title={title} subtitle={subtitle} />
      <div className="flex flex-1 items-center justify-center pb-2">
        <ProgressRing value={value} label={title} suffix={suffix} ringTone={ringTone} />
      </div>
    </GlassBoardCard>
  );
}

function DualSnapshotCard({ analytics }) {
  return (
    <GlassBoardCard className="h-full">
      <SectionHeader eyebrow="snapshot" title={analytics.student.name} subtitle={`${analytics.student.year} • ${analytics.student.rollNo} • ${analytics.student.branch}`} />
      <div className="grid gap-4 sm:grid-cols-2">
        <ProgressRing value={analytics.strength?.value ?? 0} label="Strength" suffix="" ringTone="#67e8f9" size={138} valueClassName="text-3xl" />
        <ProgressRing value={analytics.focus?.value ?? 0} label="Focus" suffix="" ringTone="#a78bfa" size={138} valueClassName="text-3xl" />
      </div>
      <div className="mt-4 grid gap-3 border-t border-slate-200/80 pt-4 text-sm text-slate-600">
        <p><span className="font-semibold text-slate-900">Top skill:</span> {analytics.strength?.label || "Awaiting data"}</p>
        <p><span className="font-semibold text-slate-900">Focus area:</span> {analytics.focus?.label || "Awaiting data"}</p>
      </div>
    </GlassBoardCard>
  );
}

function AnalyticsBoard({ analytics, title, subtitle }) {
  const [activeTile, setActiveTile] = useState("overall");
  const [trendHover, setTrendHover] = useState("");
  const [flowHover, setFlowHover] = useState("");

  const metricTiles = useMemo(() => buildMetricTiles(analytics), [analytics]);
  const trendItems = useMemo(() => buildReviewTrend(analytics), [analytics]);
  const facultySpreadItems = useMemo(() => buildFacultySpread(analytics), [analytics]);
  const parameterItems = useMemo(() => [...analytics.parameters].sort((left, right) => right.value - left.value), [analytics]);
  const skillFlowItems = useMemo(() => buildSkillFlow(analytics), [analytics]);
  const qualityScore = analytics.metrics.overallAverage;
  const balanceScore = clamp(100 - Math.abs((analytics.strength?.value ?? 0) - (analytics.focus?.value ?? 0)));
  const tileDetail = metricTiles.find((tile) => tile.id === activeTile) || metricTiles[0];

  useEffect(() => {
    setTrendHover(trendItems[trendItems.length - 1]?.label || "");
  }, [trendItems]);

  useEffect(() => {
    setFlowHover(skillFlowItems[skillFlowItems.length - 1]?.label || "");
  }, [skillFlowItems]);

  return (
    <section className="relative overflow-hidden rounded-[40px] border border-white/80 bg-white/40 p-4 shadow-[0_30px_80px_rgba(148,163,184,0.16)] backdrop-blur-md sm:p-6 xl:p-8">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-sky-100/80 via-white/30 to-emerald-100/70" />
      <div className="relative mb-5 flex flex-col gap-3 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-sky-700">statistics board</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">{title}</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">{subtitle}</p>
        </div>
        <div className="rounded-full border border-slate-200 bg-white/88 px-4 py-2 text-sm font-medium text-slate-700 shadow-sm backdrop-blur-sm">
          Active view: {tileDetail.label}
        </div>
      </div>

      <div className="relative grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {metricTiles.map((tile) => (
          <MetricTile key={tile.id} tile={tile} active={tile.id === activeTile} onClick={() => setActiveTile(tile.id)} />
        ))}
      </div>

      <div className="relative mt-4 grid gap-4 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <TrendChartCard title="Faculty Review Trend" subtitle="A smooth trend view of the submitted faculty result." items={trendItems} hoveredLabel={trendHover} setHoveredLabel={setTrendHover} />
        </div>
        <div className="xl:col-span-5">
          <VerticalBarsCard title="Performance by Parameter" subtitle="Interactive view of the strongest and weaker skill areas." items={parameterItems} />
        </div>

        <div className="xl:col-span-5">
          <VerticalBarsCard title="Faculty Review Spread" subtitle="Average score from each submitted faculty review." items={facultySpreadItems} />
        </div>
        <div className="xl:col-span-3">
          <RadialMetricCard title="Quality Score" subtitle="Overall faculty-based result" value={qualityScore} suffix="" ringTone="#67e8f9" />
        </div>
        <div className="xl:col-span-4">
          <RadialMetricCard title="Skill Balance" subtitle="Closer skill scores mean a more balanced profile" value={balanceScore} suffix="%" ringTone="#5eead4" />
        </div>

        <div className="xl:col-span-5">
          <DualSnapshotCard analytics={analytics} />
        </div>
        <div className="xl:col-span-7">
          <TrendChartCard title="Skill Flow" subtitle="A simple skill rhythm view for easy comparison across parameters." items={skillFlowItems} hoveredLabel={flowHover} setHoveredLabel={setFlowHover} />
        </div>
      </div>
    </section>
  );
}

export default function StatisticsPage() {
  const { token, user } = useAuth();
  const isStudent = user.role === "student";
  const [year, setYear] = useState("FE");
  const [students, setStudents] = useState([]);
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [analytics, setAnalytics] = useState(null);
  const [studentsLoading, setStudentsLoading] = useState(!isStudent);
  const [analyticsLoading, setAnalyticsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadMine() {
      if (!isStudent) return;

      setAnalyticsLoading(true);
      setError("");
      try {
        const response = await analyticsApi.mine(token);
        setAnalytics(response);
      } catch (loadError) {
        setError(loadError.message);
      } finally {
        setAnalyticsLoading(false);
      }
    }

    loadMine();
  }, [token, isStudent]);

  useEffect(() => {
    async function loadStudents() {
      if (isStudent) return;

      setStudentsLoading(true);
      setError("");
      try {
        const response = await usersApi.getStudents(token, year);
        setStudents(response.users);
        setSelectedStudentId((current) => (response.users.some((student) => student.id === current) ? current : response.users[0]?.id || ""));
      } catch (loadError) {
        setError(loadError.message);
      } finally {
        setStudentsLoading(false);
      }
    }

    loadStudents();
  }, [token, year, isStudent]);

  useEffect(() => {
    async function loadSelectedAnalytics() {
      if (isStudent || !selectedStudentId) {
        if (!selectedStudentId) {
          setAnalytics(null);
          setAnalyticsLoading(false);
        }
        return;
      }

      setAnalytics(null);
      setAnalyticsLoading(true);
      setError("");
      try {
        const response = await analyticsApi.student(token, selectedStudentId);
        setAnalytics(response);
      } catch (loadError) {
        setError(loadError.message);
      } finally {
        setAnalyticsLoading(false);
      }
    }

    loadSelectedAnalytics();
  }, [token, selectedStudentId, isStudent]);

  const selectedStudent = useMemo(() => students.find((student) => student.id === selectedStudentId) || analytics?.student || null, [students, selectedStudentId, analytics]);

  if (error) {
    return <div className="rounded-[32px] border border-white/70 bg-white/80 p-8 text-center text-sm text-rose-600 shadow-sm backdrop-blur-sm">{error}</div>;
  }

  if (isStudent && analyticsLoading) {
    return <div className="rounded-[32px] border border-white/70 bg-white/80 p-8 text-center text-sm text-slate-500 shadow-sm backdrop-blur-sm">Loading statistics...</div>;
  }

  return (
    <div className="page-shell gap-8">
      {!isStudent ? (
        <section className="overflow-hidden rounded-[36px] border border-slate-200/80 bg-white/78 p-5 shadow-sm backdrop-blur-sm sm:p-6">
          <div className="mb-5 flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
            <div>
              <p className="section-kicker">Statistics Explorer</p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">Interactive student analytics board</h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">Choose a year and student to open a responsive analytics dashboard with simpler charts and softer interactions.</p>
            </div>
            <YearFilter year={year} setYear={setYear} />
          </div>

          {studentsLoading ? (
            <div className="rounded-[24px] border border-slate-200 bg-slate-50 px-4 py-5 text-center text-sm text-slate-500">Loading student list...</div>
          ) : students.length ? (
            <StudentScroller students={students} selectedStudentId={selectedStudentId} onSelect={setSelectedStudentId} />
          ) : (
            <div className="rounded-[24px] border border-dashed border-slate-200 bg-slate-50 px-4 py-5 text-center text-sm text-slate-500">No students are registered for {year} yet.</div>
          )}
        </section>
      ) : null}

      {analyticsLoading ? (
        <section className="overflow-hidden rounded-[40px] border border-slate-200/80 bg-white/78 p-8 text-center text-sm text-slate-600 shadow-sm backdrop-blur-sm">
          Refreshing analytics board...
        </section>
      ) : analytics ? (
        <AnalyticsBoard
          analytics={analytics}
          title={isStudent ? `${analytics.student.name} statistics` : `${selectedStudent?.name || analytics.student.name} statistics`}
          subtitle={isStudent ? "A cleaner and more visual breakdown of your faculty-based academic performance." : "This board updates instantly when you select a different student from the list above."}
        />
      ) : (
        <div className="rounded-[32px] border border-white/70 bg-white/80 p-8 text-center text-sm text-slate-500 shadow-sm backdrop-blur-sm">Select a student to open the statistics board.</div>
      )}
    </div>
  );
}


