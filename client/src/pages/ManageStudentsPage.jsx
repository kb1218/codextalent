import { useEffect, useState } from "react";
import { usersApi } from "../api/client";
import { useAuth } from "../context/AuthContext";
import StatCard from "../components/StatCard";

const initialForm = {
  name: "",
  email: "",
  password: "",
  year: "FE",
  rollNo: "",
  branch: "Computer Engineering",
};

export default function ManageStudentsPage() {
  const { token } = useAuth();
  const [students, setStudents] = useState([]);
  const [formValues, setFormValues] = useState(initialForm);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadStudents() {
    try {
      const response = await usersApi.getStudents(token);
      setStudents(response.users);
    } catch (loadError) {
      setError(loadError.message);
    }
  }

  useEffect(() => {
    loadStudents();
  }, [token]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    try {
      await usersApi.addStudent(token, formValues);
      setFormValues(initialForm);
      setSuccess("Student added successfully.");
      await loadStudents();
    } catch (submitError) {
      setError(submitError.message);
    }
  }

  async function handleDelete(userId) {
    try {
      await usersApi.remove(token, userId);
      await loadStudents();
    } catch (deleteError) {
      setError(deleteError.message);
    }
  }

  return (
    <div className="page-shell">
      <section className="stats-grid">
        <StatCard index={0} label="Total Students" value={students.length} subtext="Registered students in the workspace" />
        <StatCard index={1} label="FE to BE" value={new Set(students.map((student) => student.year)).size} subtext="Academic years currently available" />
        <StatCard index={2} label="Latest Action" value={success ? "Added" : "Ready"} subtext={success || "Create or remove student records from this workspace."} />
        <StatCard index={3} label="Workspace Status" value="Live" subtext="Student management access is active" />
      </section>

      <section className="dashboard-grid">
        <article className="card-surface col-span-12 p-5 sm:p-6 xl:col-span-5">
          <div className="mb-5 flex flex-col gap-2 border-b border-slate-200 pb-4">
            <p className="section-kicker">Create Student</p>
            <h3 className="text-xl font-semibold tracking-tight text-slate-900">Add Student Account</h3>
            <p className="text-sm leading-6 text-slate-500">Create student accounts with the same simple form styling used across the app.</p>
          </div>
          <form className="grid grid-cols-1 gap-4 md:grid-cols-2" onSubmit={handleSubmit}>
            <label className="grid gap-2">
              <span className="text-sm font-medium text-slate-700">Name</span>
              <input className="field-input" value={formValues.name} onChange={(event) => setFormValues((current) => ({ ...current, name: event.target.value }))} required />
            </label>
            <label className="grid gap-2">
              <span className="text-sm font-medium text-slate-700">Email</span>
              <input className="field-input" type="email" value={formValues.email} onChange={(event) => setFormValues((current) => ({ ...current, email: event.target.value }))} required />
            </label>
            <label className="grid gap-2">
              <span className="text-sm font-medium text-slate-700">Password</span>
              <input className="field-input" value={formValues.password} onChange={(event) => setFormValues((current) => ({ ...current, password: event.target.value }))} required />
            </label>
            <label className="grid gap-2">
              <span className="text-sm font-medium text-slate-700">Year</span>
              <select className="field-select" value={formValues.year} onChange={(event) => setFormValues((current) => ({ ...current, year: event.target.value }))}>
                <option value="FE">FE</option>
                <option value="SE">SE</option>
                <option value="TE">TE</option>
                <option value="BE">BE</option>
              </select>
            </label>
            <label className="grid gap-2">
              <span className="text-sm font-medium text-slate-700">Roll Number</span>
              <input className="field-input" value={formValues.rollNo} onChange={(event) => setFormValues((current) => ({ ...current, rollNo: event.target.value }))} required />
            </label>
            <label className="grid gap-2">
              <span className="text-sm font-medium text-slate-700">Branch</span>
              <input className="field-input" value={formValues.branch} onChange={(event) => setFormValues((current) => ({ ...current, branch: event.target.value }))} required />
            </label>
            {error ? <p className="text-sm font-medium text-rose-600 md:col-span-2">{error}</p> : null}
            {success ? <p className="text-sm font-medium text-emerald-600 md:col-span-2">{success}</p> : null}
            <div className="md:col-span-2 flex justify-end">
              <button type="submit" className="btn-primary">Add Student</button>
            </div>
          </form>
        </article>

        <article className="card-surface col-span-12 p-5 sm:p-6 xl:col-span-7">
          <div className="mb-5 flex flex-col gap-2 border-b border-slate-200 pb-4">
            <p className="section-kicker">Student Directory</p>
            <h3 className="text-xl font-semibold tracking-tight text-slate-900">Registered Students</h3>
            <p className="text-sm leading-6 text-slate-500">A cleaner list layout with aligned badges and actions for every student record.</p>
          </div>
          <div className="grid gap-4">
            {students.map((student) => (
              <div key={student.id} className="flex flex-col gap-4 rounded-[24px] border border-slate-200 bg-slate-50 p-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-900">{student.name}</p>
                  <p className="mt-1 text-sm text-slate-500">{student.year} • {student.rollNo} • {student.branch}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="soft-badge">{student.year}</span>
                  <button type="button" className="btn-danger" onClick={() => handleDelete(student.id)}>
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        </article>
      </section>
    </div>
  );
}




