import { useEffect, useState } from "react";
import { usersApi } from "../api/client";
import { useAuth } from "../context/AuthContext";
import StatCard from "../components/StatCard";

const initialForm = {
  name: "",
  email: "",
  password: "",
  department: "Computer Engineering",
};

export default function ManageFacultyPage() {
  const { token } = useAuth();
  const [faculty, setFaculty] = useState([]);
  const [formValues, setFormValues] = useState(initialForm);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadFaculty() {
    try {
      const response = await usersApi.getFaculty(token);
      setFaculty(response.users);
    } catch (loadError) {
      setError(loadError.message);
    }
  }

  useEffect(() => {
    loadFaculty();
  }, [token]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    try {
      await usersApi.addFaculty(token, formValues);
      setFormValues(initialForm);
      setSuccess("Faculty added successfully.");
      await loadFaculty();
    } catch (submitError) {
      setError(submitError.message);
    }
  }

  async function handleDelete(userId) {
    try {
      await usersApi.remove(token, userId);
      await loadFaculty();
    } catch (deleteError) {
      setError(deleteError.message);
    }
  }

  return (
    <div className="page-shell">
      <section className="stats-grid">
        <StatCard index={0} label="Total Faculty" value={faculty.length} subtext="Active faculty accounts in the institution" />
        <StatCard index={1} label="Departments" value={new Set(faculty.map((member) => member.department)).size} subtext="Departments currently represented" />
        <StatCard index={2} label="Latest Action" value={success ? "Added" : "Ready"} subtext={success || "Create or remove faculty records from this workspace."} />
        <StatCard index={3} label="Workspace Status" value="Live" subtext="Role-based management access is active" />
      </section>

      <section className="dashboard-grid">
        <article className="card-surface col-span-12 p-5 sm:p-6 xl:col-span-5">
          <div className="mb-5 flex flex-col gap-2 border-b border-slate-200 pb-4">
            <p className="section-kicker">Create Faculty</p>
            <h3 className="text-xl font-semibold tracking-tight text-slate-900">Add Faculty Account</h3>
            <p className="text-sm leading-6 text-slate-500">Create faculty records with the same calm form system used across the dashboard.</p>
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
              <span className="text-sm font-medium text-slate-700">Department</span>
              <input className="field-input" value={formValues.department} onChange={(event) => setFormValues((current) => ({ ...current, department: event.target.value }))} required />
            </label>
            {error ? <p className="text-sm font-medium text-rose-600 md:col-span-2">{error}</p> : null}
            {success ? <p className="text-sm font-medium text-emerald-600 md:col-span-2">{success}</p> : null}
            <div className="md:col-span-2 flex justify-end">
              <button type="submit" className="btn-primary">Add Faculty</button>
            </div>
          </form>
        </article>

        <article className="card-surface col-span-12 p-5 sm:p-6 xl:col-span-7">
          <div className="mb-5 flex flex-col gap-2 border-b border-slate-200 pb-4">
            <p className="section-kicker">Faculty Directory</p>
            <h3 className="text-xl font-semibold tracking-tight text-slate-900">Current Faculty Accounts</h3>
            <p className="text-sm leading-6 text-slate-500">All faculty records follow the same clean card alignment and action spacing.</p>
          </div>
          <div className="grid gap-4">
            {faculty.map((member) => (
              <div key={member.id} className="flex flex-col gap-4 rounded-[24px] border border-slate-200 bg-slate-50 p-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-900">{member.name}</p>
                  <p className="mt-1 text-sm text-slate-500">{member.email} • {member.department}</p>
                </div>
                <button type="button" className="btn-danger" onClick={() => handleDelete(member.id)}>
                  Remove
                </button>
              </div>
            ))}
          </div>
        </article>
      </section>
    </div>
  );
}




