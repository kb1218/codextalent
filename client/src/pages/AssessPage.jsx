import { useEffect, useMemo, useState } from "react";
import { analyticsApi, assessmentApi, usersApi } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { scoreFields, years } from "../data/appConfig";
import StatCard from "../components/StatCard";
import { SummaryCard } from "../components/Charts";
import { AnalyticsSummaryGrid, FacultyReviewCard, StudentProfileCard } from "../components/StudentAnalyticsPanel";

const emptyScores = {
  academics: 0,
  leadership: 0,
  criticalThinking: 0,
  teamwork: 0,
  problemSolving: 0,
  technicalSkills: 0,
  communicationSkills: 0,
};

export default function AssessPage() {
  const { token, user } = useAuth();
  const [year, setYear] = useState("FE");
  const [students, setStudents] = useState([]);
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [analytics, setAnalytics] = useState(null);
  const [formValues, setFormValues] = useState(emptyScores);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    async function loadStudents() {
      setLoading(true);
      setError("");

      try {
        const response = await usersApi.getStudents(token, year);
        setStudents(response.users);
        setSelectedStudentId(response.users[0]?.id || "");
      } catch (loadError) {
        setError(loadError.message);
      } finally {
        setLoading(false);
      }
    }

    loadStudents();
  }, [token, year]);

  useEffect(() => {
    async function loadAnalytics() {
      if (!selectedStudentId) {
        setAnalytics(null);
        setFormValues(emptyScores);
        return;
      }

      setLoading(true);
      try {
        const response = await analyticsApi.student(token, selectedStudentId);
        setAnalytics(response);
        const currentAssessment = response.assessments.find((item) => item.faculty?.id === user.id);
        setFormValues(currentAssessment?.scores || emptyScores);
      } catch (loadError) {
        setError(loadError.message);
      } finally {
        setLoading(false);
      }
    }

    loadAnalytics();
  }, [token, selectedStudentId, user.id]);

  const selectedStudent = useMemo(() => students.find((student) => student.id === selectedStudentId) || analytics?.student || null, [students, selectedStudentId, analytics]);

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setFeedback("");
    setError("");

    try {
      await assessmentApi.save(token, {
        studentId: selectedStudentId,
        scores: Object.fromEntries(Object.entries(formValues).map(([key, value]) => [key, Number(value)])),
      });
      const response = await analyticsApi.student(token, selectedStudentId);
      setAnalytics(response);
      setFeedback("Assessment saved successfully.");
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  }

  function openAssessment(studentId) {
    setSelectedStudentId(studentId);
    setFeedback("");
    setIsModalOpen(true);
  }

  if (loading && !analytics && !students.length) {
    return <div className="card-surface p-8 text-center text-sm text-slate-500">Loading students...</div>;
  }

  return (
    <div className="page-shell">
      <section className="card-surface p-5 sm:p-6">
        <div className="mb-6 flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <p className="section-kicker">Year Selection</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">Assess students with a cleaner review workflow</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">Choose a year, open a student card, and submit marks from the popup assessment panel.</p>
          </div>
          {selectedStudent ? (
            <div className="flex flex-wrap gap-2">
              <span className="soft-badge">{selectedStudent.year}</span>
              <span className="soft-badge">{selectedStudent.rollNo}</span>
              <span className="soft-badge">{selectedStudent.branch}</span>
            </div>
          ) : null}
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {years.map((entry) => (
            <button
              key={entry}
              type="button"
              className={`rounded-[24px] border px-5 py-4 text-left text-sm font-semibold transition ${year === entry ? "border-blue-200 bg-blue-50 text-blue-700 shadow-sm" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"}`}
              onClick={() => {
                setYear(entry);
                setIsModalOpen(false);
              }}
            >
              {entry}
            </button>
          ))}
        </div>
      </section>

      {analytics ? (
        <section className="stats-grid">
          <StatCard index={0} label="Overall Average" value={`${analytics.metrics.overallAverage}/100`} subtext={`Performance band: ${analytics.metrics.performanceBand}`} />
          <StatCard index={1} label="Assessments" value={analytics.metrics.assessmentCount} subtext={`Faculty involved: ${analytics.metrics.facultyCount}`} />
          <StatCard index={2} label="Strongest Area" value={analytics.strength?.label || "-"} subtext={`${analytics.strength?.value ?? 0}/100`} />
          <StatCard index={3} label="Focus Area" value={analytics.focus?.label || "-"} subtext={`${analytics.focus?.value ?? 0}/100`} />
        </section>
      ) : null}

      {error ? <div className="card-surface p-6 text-sm text-rose-600">{error}</div> : null}

      <section className="dashboard-grid">
        <article className="card-surface col-span-12 h-full p-5 sm:p-6 xl:col-span-7">
          <div className="mb-5 flex flex-col gap-2 border-b border-slate-200 pb-4">
            <p className="section-kicker">Student Directory</p>
            <h3 className="text-xl font-semibold tracking-tight text-slate-900">{year} Student List</h3>
            <p className="text-sm leading-6 text-slate-500">Click any student to open their detail popup and submit assessment marks.</p>
          </div>
          <div className="space-y-3">
            {students.length ? (
              students.map((student) => (
                <button key={student.id} type="button" className={`student-row ${selectedStudentId === student.id ? "student-row-active" : ""}`} onClick={() => openAssessment(student.id)}>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{student.name}</p>
                    <p className="mt-1 text-sm text-slate-500">{student.rollNo} • {student.branch}</p>
                  </div>
                  <span className="soft-badge">Open</span>
                </button>
              ))
            ) : (
              <div className="rounded-[24px] border border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">No students registered in this year.</div>
            )}
          </div>
        </article>

        <div className="col-span-12 xl:col-span-5">
          {analytics ? (
            <div className="grid h-full gap-6">
              <article className="card-surface p-5 sm:p-6">
                <div className="mb-5 flex flex-col gap-2 border-b border-slate-200 pb-4">
                  <p className="section-kicker">Assessment Summary</p>
                  <h3 className="text-xl font-semibold tracking-tight text-slate-900">{selectedStudent?.name || "Select a student"}</h3>
                  <p className="text-sm leading-6 text-slate-500">Review profile information and open the scoring modal when you are ready.</p>
                </div>
                <div className="space-y-4">
                  <div className="rounded-[24px] border border-slate-200 bg-slate-50 p-4">
                    <p className="text-sm font-semibold text-slate-900">Student Details</p>
                    <p className="mt-2 text-sm text-slate-500">{selectedStudent?.year} • {selectedStudent?.rollNo} • {selectedStudent?.branch}</p>
                  </div>
                  <div className="rounded-[24px] border border-slate-200 bg-slate-50 p-4">
                    <p className="text-sm font-semibold text-slate-900">Assessment Parameters</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {scoreFields.map((field) => (
                        <span key={field.id} className="soft-badge">{field.label}</span>
                      ))}
                    </div>
                  </div>
                  <button type="button" className="btn-primary w-full" onClick={() => setIsModalOpen(true)}>
                    Open Assessment Form
                  </button>
                </div>
              </article>
              <AnalyticsSummaryGrid analytics={analytics} />
            </div>
          ) : (
            <div className="card-surface p-8 text-center text-sm text-slate-500">Select a student to view assessment details.</div>
          )}
        </div>
      </section>

      {analytics ? (
        <section className="dashboard-grid">
          <div className="col-span-12 xl:col-span-4">
            <StudentProfileCard analytics={analytics} />
          </div>
          <div className="col-span-12 xl:col-span-4">
            <FacultyReviewCard analytics={analytics} />
          </div>
          <div className="col-span-12 xl:col-span-4">
            <SummaryCard title="Assessment Guidance" items={analytics.summary} />
          </div>
        </section>
      ) : null}

      {isModalOpen && selectedStudent ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/20 px-4 py-6 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}>
          <div className="card-surface max-h-[90vh] w-full max-w-5xl overflow-y-auto p-6 sm:p-8" onClick={(event) => event.stopPropagation()}>
            <div className="mb-6 flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="section-kicker">Scoring Form</p>
                <h3 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">{selectedStudent.name}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-500">{selectedStudent.year} • {selectedStudent.rollNo} • {selectedStudent.branch}</p>
              </div>
              <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>
                Close
              </button>
            </div>

            {analytics ? (
              <div className="mb-6 flex flex-wrap gap-2">
                <span className="soft-badge">Average {analytics.metrics.overallAverage}/100</span>
                <span className="soft-badge">Band {analytics.metrics.performanceBand}</span>
                <span className="soft-badge">Assessments {analytics.metrics.assessmentCount}</span>
              </div>
            ) : null}

            <form className="grid grid-cols-1 gap-6 md:grid-cols-2" onSubmit={handleSubmit}>
              {scoreFields.map((field) => (
                <label key={field.id} className="grid gap-2">
                  <span className="text-sm font-medium text-slate-700">{field.label}</span>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    className="field-input"
                    value={formValues[field.id]}
                    onChange={(event) => setFormValues((current) => ({ ...current, [field.id]: event.target.value }))}
                    required
                  />
                </label>
              ))}

              {feedback ? <p className="text-sm font-medium text-emerald-600 md:col-span-2">{feedback}</p> : null}
              <div className="md:col-span-2 flex flex-col justify-end gap-3 sm:flex-row">
                <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary" disabled={saving}>
                  {saving ? "Saving..." : "Save Assessment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}




