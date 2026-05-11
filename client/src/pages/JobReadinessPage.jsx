import { Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { analyticsApi } from "../api/client";
import { useAuth } from "../context/AuthContext";
import StatCard from "../components/StatCard";
import { SummaryCard } from "../components/Charts";

export default function JobReadinessPage() {
  const { token, user } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadReadiness() {
      setLoading(true);
      setError("");
      try {
        const response = await analyticsApi.mine(token);
        setAnalytics(response);
      } catch (loadError) {
        setError(loadError.message);
      } finally {
        setLoading(false);
      }
    }

    loadReadiness();
  }, [token]);

  if (user?.year !== "BE") {
    return <Navigate to="/dashboard/overview" replace />;
  }

  if (loading) {
    return <div className="card-surface p-8 text-center text-sm text-slate-500">Loading job readiness...</div>;
  }

  if (error) {
    return <div className="card-surface p-8 text-center text-sm text-rose-600">{error}</div>;
  }

  if (!analytics?.jobReadiness) {
    return <div className="card-surface p-8 text-center text-sm text-slate-500">Job readiness is available only for BE students with assessment data.</div>;
  }

  const readiness = analytics.jobReadiness;
  const readinessItems = [
    `All-faculty average contributes ${readiness.teacherAverage}/100 to the readiness score.`,
    `BE year benchmark is ${readiness.yearAverage}/100 and institution benchmark across all years is ${readiness.institutionAverage}/100.`,
    `Placement-focused skill blend is ${readiness.skillBlend}/100 across technical, problem solving, communication, critical thinking, and teamwork.`,
    `Current benchmark delta is ${readiness.benchmarkDelta >= 0 ? "+" : ""}${readiness.benchmarkDelta}, which indicates how the student compares with BE and institution expectations.`,
  ];

  return (
    <div className="page-shell">
      <section className="stats-grid">
        <StatCard index={0} label="Job Ready %" value={`${readiness.percentage}%`} subtext={`Placement outlook: ${readiness.band}`} />
        <StatCard index={1} label="Teacher Average" value={`${readiness.teacherAverage}/100`} subtext="Average of all faculty assessments for this student" />
        <StatCard index={2} label="BE Benchmark" value={`${readiness.yearAverage}/100`} subtext="Average across BE students" />
        <StatCard index={3} label="Institution Average" value={`${readiness.institutionAverage}/100`} subtext="Average across all years and students" />
      </section>

      <section className="dashboard-grid">
        <div className="col-span-12 xl:col-span-7">
          <article className="card-surface h-full p-5 sm:p-6">
            <div className="mb-5 flex flex-col gap-2 border-b border-slate-200 pb-4">
              <p className="section-kicker">Placement Readiness</p>
              <h2 className="text-2xl font-semibold tracking-tight text-slate-900">{analytics.student.name} job readiness report</h2>
              <p className="text-sm leading-6 text-slate-500">This BE-only score is generated from the average of all teachers, BE benchmark, institution-wide benchmark across all years, and placement-relevant skills.</p>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-[24px] border border-slate-200 bg-slate-50 p-5">
                <p className="section-kicker">Readiness Band</p>
                <h3 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">{readiness.band}</h3>
                <p className="mt-3 text-sm leading-6 text-slate-500">{readiness.explanation}</p>
              </div>
              <div className="rounded-[24px] border border-slate-200 bg-slate-50 p-5">
                <p className="section-kicker">Benchmarks</p>
                <div className="mt-4 space-y-3 text-sm text-slate-600">
                  <p>Combined benchmark average: {readiness.benchmarkAverage}/100</p>
                  <p>Faculty coverage score: {readiness.facultyCoverageScore}/100</p>
                  <p>Assessment count: {analytics.metrics.assessmentCount}</p>
                  <p>Performance band: {analytics.metrics.performanceBand}</p>
                </div>
              </div>
            </div>
          </article>
        </div>

        <div className="col-span-12 xl:col-span-5">
          <SummaryCard title="How This Is Calculated" items={readinessItems} />
        </div>
      </section>

      <section className="dashboard-grid">
        <div className="col-span-12 xl:col-span-6">
          <SummaryCard title="Improvement Points" items={readiness.improvements} />
        </div>
        <div className="col-span-12 xl:col-span-6">
          <article className="card-surface h-full p-5 sm:p-6">
            <div className="mb-5 flex flex-col gap-2 border-b border-slate-200 pb-4">
              <p className="section-kicker">Placement Focus</p>
              <h3 className="text-xl font-semibold tracking-tight text-slate-900">Recommended next steps</h3>
              <p className="text-sm leading-6 text-slate-500">Use these BE-specific actions to improve placement readiness in the next faculty review cycle.</p>
            </div>
            <div className="space-y-3 text-sm leading-6 text-slate-600">
              <div className="rounded-[24px] border border-slate-200 bg-slate-50 px-4 py-4">Prioritize mock interviews and aptitude sessions every week until the lowest two placement skills cross 80/100.</div>
              <div className="rounded-[24px] border border-slate-200 bg-slate-50 px-4 py-4">Complete at least one portfolio-quality project and present it clearly to improve technical depth and communication together.</div>
              <div className="rounded-[24px] border border-slate-200 bg-slate-50 px-4 py-4">Request fresh faculty assessments after measurable improvement so the readiness score reflects recent progress.</div>
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}


