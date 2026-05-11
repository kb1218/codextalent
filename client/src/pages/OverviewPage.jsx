import { useEffect, useMemo, useState } from "react";
import { analyticsApi, usersApi } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { years } from "../data/appConfig";
import { BarChart } from "../components/Charts";

function DetailRow({ label, value }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-slate-200/80 py-3 first:pt-0 last:border-b-0 last:pb-0">
      <span className="text-sm font-medium text-slate-500">{label}</span>
      <span className="text-right text-sm font-semibold text-slate-900">{value || "-"}</span>
    </div>
  );
}

function ActionButton({ children, variant = "primary", ...props }) {
  const className =
    variant === "secondary"
      ? "inline-flex min-h-11 items-center justify-center rounded-full border border-slate-200 bg-white/80 px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:bg-white hover:shadow"
      : "inline-flex min-h-11 items-center justify-center rounded-full bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:bg-slate-800 hover:shadow";

  return (
    <button type="button" className={className} {...props}>
      {children}
    </button>
  );
}

function OverviewModal({ title, subtitle, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/20 px-4 py-6 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-3xl rounded-[32px] border border-white/70 bg-white/95 p-6 shadow-xl backdrop-blur sm:p-8" onClick={(event) => event.stopPropagation()}>
        <div className="mb-6 flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="section-kicker">Overview Detail</p>
            <h3 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">{title}</h3>
            {subtitle ? <p className="mt-2 text-sm leading-6 text-slate-500">{subtitle}</p> : null}
          </div>
          <ActionButton variant="secondary" onClick={onClose}>Close</ActionButton>
        </div>
        {children}
      </div>
    </div>
  );
}

function StudentInfoPanel({ analytics, onOpenProfile, onOpenFaculty }) {
  const rows = [
    ["Email", analytics.student.email],
    ["Roll Number", analytics.student.rollNo],
    ["Academic Year", analytics.student.year],
    ["Branch", analytics.student.branch],
    ["Academic Result", `${analytics.metrics.overallAverage}/100`],
    ["Performance Band", analytics.metrics.performanceBand],
  ];

  return (
    <article className="rounded-[32px] border border-white/70 bg-white/80 p-6 shadow-sm backdrop-blur-sm">
      <div className="mb-5 flex flex-col gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="section-kicker">Student Profile</p>
          <h3 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">{analytics.student.name}</h3>
          <p className="mt-2 text-sm leading-6 text-slate-500">Profile details and academic result for the current academic year.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <ActionButton variant="secondary" onClick={onOpenProfile}>View Details</ActionButton>
          <ActionButton onClick={onOpenFaculty}>Faculty Input</ActionButton>
        </div>
      </div>
      <div className="grid gap-x-8 sm:grid-cols-2">
        {rows.map(([label, value]) => (
          <DetailRow key={label} label={label} value={value} />
        ))}
      </div>
    </article>
  );
}

function FacultyInputSection({ analytics, heading = "Faculty Input Overview", description = "A single simple analytics view based on average marks submitted by faculty." }) {
  return (
    <div className="grid gap-4">
      <BarChart title={heading} subtitle={description} items={analytics.parameters.map((item) => ({ label: item.label, value: item.value }))} />
      <div className="rounded-[28px] border border-slate-200/80 bg-white/70 px-5 py-4 text-sm leading-6 text-slate-600 shadow-sm backdrop-blur-sm">
        This chart shows the average faculty input for each assessment parameter. The current overall result is <span className="font-semibold text-slate-900">{analytics.metrics.overallAverage}/100</span> with a <span className="font-semibold text-slate-900">{analytics.metrics.performanceBand}</span> performance level.
      </div>
    </div>
  );
}

function StudentOverview({ data }) {
  const [modal, setModal] = useState("");

  return (
    <div className="page-shell gap-8">
      <section className="overflow-hidden rounded-[36px] border border-white/70 bg-gradient-to-br from-white via-sky-50 to-rose-50 p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <p className="section-kicker">Student Overview</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">{data.student.name}</h2>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">Your overview now keeps only the most useful details: academic identity, year-wise result, and one clear faculty-based analytics view.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <ActionButton variant="secondary" onClick={() => setModal("profile")}>Open Profile</ActionButton>
            <ActionButton onClick={() => setModal("faculty")}>Open Faculty Result</ActionButton>
          </div>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-3xl bg-white/65 px-4 py-4 shadow-sm backdrop-blur-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-blue-600">Year</p>
            <p className="mt-3 text-lg font-semibold text-slate-900">{data.student.year}</p>
          </div>
          <div className="rounded-3xl bg-white/65 px-4 py-4 shadow-sm backdrop-blur-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-blue-600">Roll No</p>
            <p className="mt-3 text-lg font-semibold text-slate-900">{data.student.rollNo}</p>
          </div>
          <div className="rounded-3xl bg-white/65 px-4 py-4 shadow-sm backdrop-blur-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-blue-600">Academic Result</p>
            <p className="mt-3 text-lg font-semibold text-slate-900">{data.metrics.overallAverage}/100</p>
          </div>
          <div className="rounded-3xl bg-white/65 px-4 py-4 shadow-sm backdrop-blur-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-blue-600">Faculty Reviews</p>
            <p className="mt-3 text-lg font-semibold text-slate-900">{data.metrics.assessmentCount}</p>
          </div>
        </div>
      </section>

      <section className="grid gap-8 xl:grid-cols-[0.94fr,1.06fr]">
        <StudentInfoPanel analytics={data} onOpenProfile={() => setModal("profile")} onOpenFaculty={() => setModal("faculty")} />
        <FacultyInputSection analytics={data} />
      </section>

      {modal === "profile" ? (
        <OverviewModal title={`${data.student.name} profile`} subtitle="Student identity, academic year, and current result." onClose={() => setModal("")}>
          <div className="grid gap-x-8 sm:grid-cols-2">
            <DetailRow label="Name" value={data.student.name} />
            <DetailRow label="Email" value={data.student.email} />
            <DetailRow label="Roll Number" value={data.student.rollNo} />
            <DetailRow label="Academic Year" value={data.student.year} />
            <DetailRow label="Branch" value={data.student.branch} />
            <DetailRow label="Academic Result" value={`${data.metrics.overallAverage}/100`} />
            <DetailRow label="Performance Band" value={data.metrics.performanceBand} />
            <DetailRow label="Faculty Assessments" value={data.metrics.assessmentCount} />
          </div>
        </OverviewModal>
      ) : null}

      {modal === "faculty" ? (
        <OverviewModal title="Faculty input details" subtitle="Average marks and review records submitted by faculty." onClose={() => setModal("")}>
          <div className="grid gap-6">
            <div className="grid gap-x-8 sm:grid-cols-2">
              {data.parameters.map((item) => (
                <DetailRow key={item.id} label={item.label} value={`${item.value}/100`} />
              ))}
            </div>
            <div className="rounded-[28px] border border-slate-200 bg-slate-50 p-5">
              <p className="text-sm font-semibold text-slate-900">Faculty Review Records</p>
              <div className="mt-4 space-y-3">
                {data.assessments.length ? (
                  data.assessments.map((assessment) => (
                    <div key={assessment.id} className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-4 py-3">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{assessment.faculty?.name || "Faculty Reviewer"}</p>
                        <p className="mt-1 text-sm text-slate-500">{assessment.faculty?.email || "-"}</p>
                      </div>
                      <span className="text-sm font-semibold text-slate-900">{assessment.average}/100</span>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-slate-500">No faculty assessments have been submitted yet.</p>
                )}
              </div>
            </div>
          </div>
        </OverviewModal>
      ) : null}
    </div>
  );
}

function StaffOverview({ token }) {
  const [year, setYear] = useState("FE");
  const [students, setStudents] = useState([]);
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [error, setError] = useState("");
  const [modal, setModal] = useState("");

  useEffect(() => {
    async function loadStudents() {
      setLoading(true);
      setError("");
      try {
        const response = await usersApi.getStudents(token, year);
        setStudents(response.users);
        setSelectedStudentId((current) => (response.users.some((student) => student.id === current) ? current : response.users[0]?.id || ""));
        if (!response.users.length) {
          setAnalytics(null);
        }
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
        return;
      }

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

    loadAnalytics();
  }, [token, selectedStudentId]);

  const activeAnalytics = analytics?.student?.id === selectedStudentId ? analytics : null;
  const selectedStudent = useMemo(() => students.find((student) => student.id === selectedStudentId) || activeAnalytics?.student || null, [students, activeAnalytics, selectedStudentId]);

  if (loading) {
    return <div className="rounded-[32px] border border-white/70 bg-white/80 p-8 text-center text-sm text-slate-500 shadow-sm backdrop-blur-sm">Loading overview...</div>;
  }

  if (error) {
    return <div className="rounded-[32px] border border-white/70 bg-white/80 p-8 text-center text-sm text-rose-600 shadow-sm backdrop-blur-sm">{error}</div>;
  }

  return (
    <div className="page-shell gap-8">
      <section className="overflow-hidden rounded-[36px] border border-white/70 bg-gradient-to-br from-white via-sky-50 to-emerald-50 p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <p className="section-kicker">Overview</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">Student records by academic year</h2>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">Select a year to open student information like email, roll number, and academic result. Click any student to open a detailed popup.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            {years.map((entry) => (
              <button
                key={entry}
                type="button"
                className={`rounded-full px-4 py-2.5 text-sm font-semibold transition duration-200 hover:-translate-y-0.5 ${year === entry ? "bg-slate-900 text-white shadow-sm" : "border border-slate-200 bg-white/80 text-slate-700 shadow-sm hover:bg-white"}`}
                onClick={() => setYear(entry)}
              >
                {entry}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-8 xl:grid-cols-[0.92fr,1.08fr]">
        <article className="rounded-[32px] border border-white/70 bg-white/80 p-6 shadow-sm backdrop-blur-sm">
          <div className="mb-5 border-b border-slate-200 pb-4">
            <p className="section-kicker">Students</p>
            <h3 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">{year} student list</h3>
            <p className="mt-2 text-sm leading-6 text-slate-500">Each row opens a popup and refreshes the simple faculty-based result view.</p>
          </div>
          <div className="space-y-2">
            {students.length ? (
              students.map((student) => (
                <button
                  key={student.id}
                  type="button"
                  className={`flex w-full items-center justify-between gap-4 rounded-[24px] px-4 py-4 text-left transition duration-200 hover:-translate-y-0.5 hover:bg-sky-50 hover:shadow-sm ${selectedStudentId === student.id ? "bg-sky-50 shadow-sm" : "bg-transparent"}`}
                  onClick={() => {
                    setSelectedStudentId(student.id);
                    setModal("profile");
                  }}
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{student.name}</p>
                    <p className="mt-1 text-sm text-slate-500">{student.email}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-slate-700">{student.rollNo}</p>
                    <p className="mt-1 text-xs font-semibold uppercase tracking-[0.2em] text-blue-600">{student.year}</p>
                  </div>
                </button>
              ))
            ) : (
              <div className="rounded-[24px] border border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">No students are registered in this year yet.</div>
            )}
          </div>
        </article>

        <div className="grid gap-6">
          {selectedStudent && activeAnalytics ? (
            <>
              <StudentInfoPanel analytics={activeAnalytics} onOpenProfile={() => setModal("profile")} onOpenFaculty={() => setModal("faculty")} />
              {analyticsLoading ? (
                <div className="rounded-[32px] border border-white/70 bg-white/80 p-8 text-center text-sm text-slate-500 shadow-sm backdrop-blur-sm">Refreshing faculty input...</div>
              ) : (
                <FacultyInputSection analytics={activeAnalytics} heading="Student result from faculty input" description="One simple analytics view based on submitted faculty marks for the selected student." />
              )}
            </>
          ) : (
            <div className="rounded-[32px] border border-white/70 bg-white/80 p-8 text-center text-sm text-slate-500 shadow-sm backdrop-blur-sm">Select a student to view profile information and faculty-based academic result.</div>
          )}
        </div>
      </section>

      {modal === "profile" && selectedStudent ? (
        <OverviewModal title={`${selectedStudent.name} details`} subtitle="Student profile and year-wise academic record." onClose={() => setModal("")}>
          <div className="grid gap-x-8 sm:grid-cols-2">
            <DetailRow label="Name" value={selectedStudent.name} />
            <DetailRow label="Email" value={selectedStudent.email} />
            <DetailRow label="Roll Number" value={selectedStudent.rollNo} />
            <DetailRow label="Academic Year" value={selectedStudent.year} />
            <DetailRow label="Branch" value={selectedStudent.branch} />
            <DetailRow label="Academic Result" value={activeAnalytics ? `${activeAnalytics.metrics.overallAverage}/100` : "Loading..."} />
            <DetailRow label="Performance Band" value={activeAnalytics?.metrics.performanceBand || "Loading..."} />
            <DetailRow label="Faculty Assessments" value={activeAnalytics?.metrics.assessmentCount ?? "Loading..."} />
          </div>
        </OverviewModal>
      ) : null}

      {modal === "faculty" && activeAnalytics ? (
        <OverviewModal title="Faculty input details" subtitle="Simple result view and faculty review records for the selected student." onClose={() => setModal("")}>
          <div className="grid gap-6">
            <div className="grid gap-x-8 sm:grid-cols-2">
              {activeAnalytics.parameters.map((item) => (
                <DetailRow key={item.id} label={item.label} value={`${item.value}/100`} />
              ))}
            </div>
            <div className="rounded-[28px] border border-slate-200 bg-slate-50 p-5">
              <p className="text-sm font-semibold text-slate-900">Faculty Review Records</p>
              <div className="mt-4 space-y-3">
                {activeAnalytics.assessments.length ? (
                  activeAnalytics.assessments.map((assessment) => (
                    <div key={assessment.id} className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-4 py-3">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{assessment.faculty?.name || "Faculty Reviewer"}</p>
                        <p className="mt-1 text-sm text-slate-500">{assessment.faculty?.email || "-"}</p>
                      </div>
                      <span className="text-sm font-semibold text-slate-900">{assessment.average}/100</span>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-slate-500">No faculty assessments have been submitted yet.</p>
                )}
              </div>
            </div>
          </div>
        </OverviewModal>
      ) : null}
    </div>
  );
}

export default function OverviewPage() {
  const { token, user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadMine() {
      if (user.role !== "student") {
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");
      try {
        const response = await analyticsApi.mine(token);
        setData(response);
      } catch (loadError) {
        setError(loadError.message);
      } finally {
        setLoading(false);
      }
    }

    loadMine();
  }, [token, user.role]);

  if (user.role !== "student") {
    return <StaffOverview token={token} />;
  }

  if (loading) {
    return <div className="rounded-[32px] border border-white/70 bg-white/80 p-8 text-center text-sm text-slate-500 shadow-sm backdrop-blur-sm">Loading overview...</div>;
  }

  if (error) {
    return <div className="rounded-[32px] border border-white/70 bg-white/80 p-8 text-center text-sm text-rose-600 shadow-sm backdrop-blur-sm">{error}</div>;
  }

  return <StudentOverview data={data} />;
}