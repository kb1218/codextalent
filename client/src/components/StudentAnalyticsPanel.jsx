import StatCard from "./StatCard";
import { BarChart, LineChart, RadialChart, SummaryCard } from "./Charts";

function MetricMiniCard({ label, value, detail }) {
  return (
    <article className="card-subtle p-5">
      <p className="section-kicker">{label}</p>
      <h4 className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">{value}</h4>
      <p className="mt-2 text-sm leading-6 text-slate-500">{detail}</p>
    </article>
  );
}

function MlInsightCard({ eyebrow, title, value, detail, explanation }) {
  return (
    <article className="card-surface h-full p-5 sm:p-6">
      <div className="mb-4 flex flex-col gap-2 border-b border-slate-100 pb-4">
        <p className="section-kicker">{eyebrow}</p>
        <h3 className="text-xl font-semibold tracking-tight text-slate-900">{title}</h3>
      </div>
      <p className="text-3xl font-semibold tracking-tight text-slate-900">{value}</p>
      <p className="mt-3 text-sm leading-6 text-slate-600">{detail}</p>
      <p className="mt-4 text-sm leading-6 text-slate-500">{explanation}</p>
    </article>
  );
}

export function AnalyticsSummaryGrid({ analytics }) {
  return (
    <div className="grid h-full grid-cols-1 gap-5 sm:grid-cols-2">
      <MetricMiniCard label="Overall Average" value={`${analytics.metrics.overallAverage}/100`} detail={`Performance band: ${analytics.metrics.performanceBand}`} />
      <MetricMiniCard label="Assessments" value={analytics.metrics.assessmentCount} detail={`Faculty involved: ${analytics.metrics.facultyCount}`} />
      <MetricMiniCard label="Strongest Area" value={analytics.strength?.label || "-"} detail={`${analytics.strength?.value ?? 0}/100`} />
      <MetricMiniCard label="Focus Area" value={analytics.focus?.label || "-"} detail={`${analytics.focus?.value ?? 0}/100`} />
    </div>
  );
}

export function MlInsightsSection({ analytics }) {
  const { mlInsights } = analytics;

  if (!mlInsights) return null;

  return (
    <section className="dashboard-grid">
      <div className="col-span-12 xl:col-span-4">
        <MlInsightCard
          eyebrow={mlInsights.prediction.algorithm}
          title="Prediction"
          value={`${mlInsights.prediction.predictedNextAverage}/100`}
          detail={`${mlInsights.prediction.trend} trend with ${mlInsights.prediction.confidence}% confidence.`}
          explanation={mlInsights.prediction.explanation}
        />
      </div>
      <div className="col-span-12 xl:col-span-4">
        <MlInsightCard
          eyebrow={mlInsights.clustering.algorithm}
          title="Cluster"
          value={mlInsights.clustering.label}
          detail={`Cluster ${mlInsights.clustering.clusterId} with cohort size ${mlInsights.clustering.cohortSize}.`}
          explanation={mlInsights.clustering.explanation}
        />
      </div>
      <div className="col-span-12 xl:col-span-4">
        <MlInsightCard
          eyebrow={mlInsights.risk.algorithm}
          title="Risk"
          value={mlInsights.risk.level}
          detail={`Intervention probability ${mlInsights.risk.probability}%. Drivers: ${(mlInsights.risk.drivers || []).join(", ") || "Balanced performance"}.`}
          explanation={mlInsights.risk.explanation}
        />
      </div>
    </section>
  );
}

export function FacultyReviewCard({ analytics }) {
  return (
    <article className="card-surface h-full p-5 sm:p-6">
      <div className="mb-4 flex flex-col gap-2 border-b border-slate-100 pb-4">
        <p className="section-kicker">Faculty Review</p>
        <h3 className="text-xl font-semibold tracking-tight text-slate-900">Assessment Records</h3>
        <p className="text-sm leading-6 text-slate-500">Recent evaluation records for the selected student.</p>
      </div>

      <div className="space-y-3">
        {analytics.assessments.length ? (
          analytics.assessments.map((assessment) => (
            <div key={assessment.id} className="rounded-3xl border border-slate-200 bg-slate-50 px-4 py-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-slate-900">{assessment.faculty?.name || "Faculty Reviewer"}</p>
                  <p className="mt-1 text-sm text-slate-500">{assessment.updatedAt ? new Date(assessment.updatedAt).toLocaleDateString() : "-"}</p>
                </div>
                <span className="soft-badge">{assessment.average}/100</span>
              </div>
            </div>
          ))
        ) : (
          <div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">
            No faculty assessments available yet.
          </div>
        )}
      </div>
    </article>
  );
}

export function StudentProfileCard({ analytics }) {
  return (
    <article className="card-surface h-full p-5 sm:p-6">
      <div className="mb-4 flex flex-col gap-2 border-b border-slate-100 pb-4">
        <p className="section-kicker">Student Profile</p>
        <h3 className="text-xl font-semibold tracking-tight text-slate-900">{analytics.student.name}</h3>
        <p className="text-sm leading-6 text-slate-500">{analytics.student.year} • {analytics.student.rollNo} • {analytics.student.branch}</p>
      </div>

      <div className="flex flex-wrap gap-2">
        <span className="soft-badge">Average {analytics.metrics.overallAverage}/100</span>
        <span className="soft-badge">{analytics.metrics.performanceBand}</span>
        <span className="soft-badge">Assessments {analytics.metrics.assessmentCount}</span>
        <span className="soft-badge">Faculty {analytics.metrics.facultyCount}</span>
      </div>
    </article>
  );
}

export function StatisticsChartsGrid({ analytics }) {
  const parameterItems = analytics.parameters.map((item) => ({
    label: item.label,
    value: item.value,
  }));

  return (
    <section className="dashboard-grid">
      <div className="col-span-12 xl:col-span-5">
        <BarChart title="Parameter Breakdown" subtitle="Average marks across submitted assessments" items={parameterItems} />
      </div>
      <div className="col-span-12 xl:col-span-4">
        <LineChart title="Performance Trend" subtitle="A simple view of parameter movement" items={parameterItems} />
      </div>
      <div className="col-span-12 xl:col-span-3">
        <div className="grid h-full gap-5">
          <RadialChart title="Performance Index" value={analytics.metrics.overallAverage} subtitle={`${analytics.student.name} • ${analytics.student.year}`} />
          <FacultyReviewCard analytics={analytics} />
        </div>
      </div>
    </section>
  );
}

export function AiSummarySections({ analytics }) {
  const detailItems = [
    `Current average is ${analytics.metrics.overallAverage}/100 with a ${analytics.metrics.performanceBand.toLowerCase()} performance level.`,
    analytics.strength ? `${analytics.strength.label} is the strongest area at ${analytics.strength.value}/100.` : "No strongest area available yet.",
    analytics.focus ? `${analytics.focus.label} needs the most attention at ${analytics.focus.value}/100.` : "No focus area available yet.",
  ];

  return (
    <div className="page-shell">
      <section className="dashboard-grid">
        <div className="col-span-12 xl:col-span-6">
          <SummaryCard title="AI Improvement Summary" items={analytics.summary} />
        </div>
        <div className="col-span-12 xl:col-span-6">
          <SummaryCard title="Faculty Guidance Notes" items={detailItems} />
        </div>
      </section>
      <section className="dashboard-grid">
        <div className="col-span-12 xl:col-span-6">
          <StudentProfileCard analytics={analytics} />
        </div>
        <div className="col-span-12 xl:col-span-6">
          <FacultyReviewCard analytics={analytics} />
        </div>
      </section>
      <MlInsightsSection analytics={analytics} />
    </div>
  );
}

export function StatisticsPanel({ analytics }) {
  return (
    <div className="page-shell">
      <section className="stats-grid">
        <StatCard label="Overall Average" value={`${analytics.metrics.overallAverage}/100`} subtext={`Performance band: ${analytics.metrics.performanceBand}`} />
        <StatCard label="Assessments" value={analytics.metrics.assessmentCount} subtext={`Faculty involved: ${analytics.metrics.facultyCount}`} />
        <StatCard label="Strongest Area" value={analytics.strength?.label || "-"} subtext={`${analytics.strength?.value ?? 0}/100`} />
        <StatCard label="Focus Area" value={analytics.focus?.label || "-"} subtext={`${analytics.focus?.value ?? 0}/100`} />
      </section>
      <MlInsightsSection analytics={analytics} />
      <StatisticsChartsGrid analytics={analytics} />
      <section className="dashboard-grid">
        <div className="col-span-12 xl:col-span-6">
          <StudentProfileCard analytics={analytics} />
        </div>
        <div className="col-span-12 xl:col-span-6">
          <SummaryCard title="Statistics Notes" items={analytics.summary} />
        </div>
      </section>
    </div>
  );
}

export function AiSummaryPanel({ analytics }) {
  return (
    <div className="page-shell">
      <section className="stats-grid">
        <StatCard label="Student" value={analytics.student.name} subtext={`${analytics.student.year} • ${analytics.student.rollNo}`} />
        <StatCard label="Average" value={`${analytics.metrics.overallAverage}/100`} subtext={analytics.metrics.performanceBand} />
        <StatCard label="Strength" value={analytics.strength?.label || "-"} subtext={`${analytics.strength?.value ?? 0}/100`} />
        <StatCard label="Priority Focus" value={analytics.focus?.label || "-"} subtext={`${analytics.focus?.value ?? 0}/100`} />
      </section>
      <AiSummarySections analytics={analytics} />
    </div>
  );
}

export default function StudentAnalyticsPanel({ analytics }) {
  return <StatisticsPanel analytics={analytics} />;
}
