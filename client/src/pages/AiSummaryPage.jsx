import { useEffect, useState } from "react";
import { analyticsApi, usersApi } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { years } from "../data/appConfig";
import { AiSummaryPanel, AiSummarySections, AnalyticsSummaryGrid } from "../components/StudentAnalyticsPanel";

function YearFilter({ year, setYear }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {years.map((entry) => (
        <button
          key={entry}
          type="button"
          className={`rounded-[24px] border px-5 py-4 text-left text-sm font-semibold transition ${year === entry ? "border-blue-200 bg-blue-50 text-blue-700 shadow-sm" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"}`}
          onClick={() => setYear(entry)}
        >
          {entry}
        </button>
      ))}
    </div>
  );
}

export default function AiSummaryPage() {
  const { token, user } = useAuth();
  const [year, setYear] = useState("FE");
  const [students, setStudents] = useState([]);
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadMine() {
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

    if (user.role === "student") {
      loadMine();
    }
  }, [token, user.role]);

  useEffect(() => {
    async function loadStudents() {
      if (user.role === "student") return;

      setLoading(true);
      setError("");
      try {
        const response = await usersApi.getStudents(token, year);
        const nextId = response.users[0]?.id || "";
        setStudents(response.users);
        setSelectedStudentId(nextId);
        if (!nextId) {
          setAnalytics(null);
          setLoading(false);
        }
      } catch (loadError) {
        setError(loadError.message);
        setLoading(false);
      }
    }

    loadStudents();
  }, [token, user.role, year]);

  useEffect(() => {
    async function loadAnalytics() {
      if (user.role === "student" || !selectedStudentId) return;

      setLoading(true);
      setError("");
      try {
        const response = await analyticsApi.student(token, selectedStudentId);
        setAnalytics(response);
      } catch (loadError) {
        setError(loadError.message);
      } finally {
        setLoading(false);
      }
    }

    loadAnalytics();
  }, [token, user.role, selectedStudentId]);

  if (loading) {
    return <div className="card-surface p-8 text-center text-sm text-slate-500">Loading AI summary...</div>;
  }

  if (error) {
    return <div className="card-surface p-8 text-center text-sm text-rose-600">{error}</div>;
  }

  if (user.role === "student") {
    return <AiSummaryPanel analytics={analytics} />;
  }

  return (
    <div className="page-shell">
      <section className="card-surface p-5 sm:p-6">
        <div className="mb-6 flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <p className="section-kicker">AI Summary Explorer</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">Focused academic guidance by year</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">Review AI-generated improvement notes, strengths, and focus areas in a clean, easy-to-scan layout.</p>
          </div>
          <div className="status-pill">AI insight board</div>
        </div>
        <YearFilter year={year} setYear={setYear} />
      </section>

      <section className="dashboard-grid">
        <article className="card-surface col-span-12 h-full p-5 sm:p-6 xl:col-span-7">
          <div className="mb-5 flex flex-col gap-2 border-b border-slate-200 pb-4">
            <p className="section-kicker">Students</p>
            <h3 className="text-xl font-semibold tracking-tight text-slate-900">{year} Summary Records</h3>
            <p className="text-sm leading-6 text-slate-500">Select a student to open their AI guidance, review summaries, and profile metrics.</p>
          </div>
          <div className="space-y-3">
            {students.map((student) => (
              <button key={student.id} type="button" className={`student-row ${selectedStudentId === student.id ? "student-row-active" : ""}`} onClick={() => setSelectedStudentId(student.id)}>
                <div>
                  <p className="text-sm font-semibold text-slate-900">{student.name}</p>
                  <p className="mt-1 text-sm text-slate-500">{student.rollNo} • {student.branch}</p>
                </div>
                <span className="soft-badge">{student.year}</span>
              </button>
            ))}
          </div>
        </article>

        <div className="col-span-12 xl:col-span-5">
          {analytics ? <AnalyticsSummaryGrid analytics={analytics} /> : <div className="card-surface p-8 text-center text-sm text-slate-500">Select a student to view the AI summary.</div>}
        </div>
      </section>

      {analytics ? <AiSummarySections analytics={analytics} /> : null}
    </div>
  );
}




