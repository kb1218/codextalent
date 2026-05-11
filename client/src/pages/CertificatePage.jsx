import { useEffect, useState } from "react";
import { analyticsApi } from "../api/client";
import { useAuth } from "../context/AuthContext";
import StatCard from "../components/StatCard";
import { BarChart, SummaryCard } from "../components/Charts";

export default function CertificatePage() {
  const { token, user } = useAuth();
  const [certificate, setCertificate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadCertificate() {
      setLoading(true);
      try {
        const response = await analyticsApi.certificate(token, user.id);
        setCertificate(response.certificate);
      } catch (loadError) {
        setError(loadError.message);
      } finally {
        setLoading(false);
      }
    }

    loadCertificate();
  }, [token, user.id]);

  if (loading) {
    return <div className="card-surface p-8 text-center text-sm text-slate-500">Preparing certificate...</div>;
  }

  if (error) {
    return <div className="card-surface p-8 text-center text-sm text-rose-600">{error}</div>;
  }

  return (
    <div className="page-shell printable-certificate">
      <section className="card-surface p-6 sm:p-8">
        <div className="flex flex-col gap-6 border-b border-slate-200 pb-6 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="section-kicker">Formal Certificate</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">Student Assessment Performance Certificate</h2>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-500">This certificate presents the current academic assessment summary for official review.</p>
          </div>
          <button type="button" className="btn-primary" onClick={() => window.print()}>
            Print Certificate
          </button>
        </div>

        <div className="mt-6 rounded-[28px] border border-slate-200 bg-slate-50 p-6 text-left">
          <h3 className="text-2xl font-semibold tracking-tight text-slate-900">{certificate.student.name}</h3>
          <p className="mt-2 text-sm text-slate-600">{certificate.student.year} • {certificate.student.rollNo} • {certificate.student.branch}</p>
        </div>
      </section>

      <section className="stats-grid">
        <StatCard index={0} label="Overall Average" value={`${certificate.metrics.overallAverage}/100`} subtext="Combined average across all assessments" />
        <StatCard index={1} label="Performance Band" value={certificate.metrics.performanceBand} subtext="Current performance classification" />
        <StatCard index={2} label="Assessments" value={certificate.metrics.assessmentCount} subtext="Submitted by faculty reviewers" />
        <StatCard index={3} label="Faculty Count" value={certificate.metrics.facultyCount} subtext="Faculty involved in this record" />
      </section>

      <section className="dashboard-grid">
        <div className="col-span-12 xl:col-span-6">
          <BarChart title="Parameter Summary" subtitle="Average faculty evaluation across all assessment parameters" items={certificate.parameters.map((item) => ({ label: item.label, value: item.value }))} />
        </div>
        <div className="col-span-12 xl:col-span-6">
          <SummaryCard title="AI Growth Recommendations" items={certificate.summary} />
        </div>
      </section>
    </div>
  );
}




