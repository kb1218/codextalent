import { Navigate, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { getDefaultPath } from "../data/appConfig";

const loginSeed = { email: "", password: "" };
const registerSeed = {
  name: "",
  email: "",
  password: "",
  role: "student",
  year: "FE",
  rollNo: "",
  branch: "Computer Engineering",
  department: "Computer Engineering",
};

export default function LandingPage() {
  const navigate = useNavigate();
  const { login, register, isAuthenticated, user } = useAuth();
  const [activeTab, setActiveTab] = useState("login");
  const [loginValues, setLoginValues] = useState(loginSeed);
  const [registerValues, setRegisterValues] = useState(registerSeed);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (isAuthenticated && user) {
    return <Navigate to={getDefaultPath(user.role, user)} replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const account =
        activeTab === "login"
          ? await login(loginValues)
          : await register({
              ...registerValues,
              department: registerValues.role === "student" ? registerValues.branch : registerValues.department,
            });

      navigate(getDefaultPath(account.role, account));
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass = "w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-500 focus:border-blue-400 focus:outline-none focus:ring-4 focus:ring-blue-100";

  return (
    <div className="min-h-screen bg-transparent text-slate-900">
      <section className="flex min-h-screen items-center justify-center px-4 py-16 sm:px-6 lg:px-8">
        <div className="w-full max-w-6xl">
          <div className="mx-auto max-w-3xl text-center">
            <p className="section-kicker">Student Assessment Platform</p>
            <h1 className="mt-4 text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">A minimal workspace for assessments, analytics, and student progress.</h1>
            <p className="mt-4 text-base leading-7 text-slate-600 sm:text-lg">Login or register below. Everything else stays below the fold so the first screen feels clear and easy to use.</p>
          </div>

          <div className="mx-auto mt-10 max-w-2xl card-surface p-6 sm:p-8">
            <div className="mx-auto inline-grid grid-cols-2 rounded-2xl bg-slate-100 p-1">
              <button type="button" className={`rounded-xl px-5 py-2.5 text-sm font-semibold transition ${activeTab === "login" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-900"}`} onClick={() => setActiveTab("login")}>
                Login
              </button>
              <button type="button" className={`rounded-xl px-5 py-2.5 text-sm font-semibold transition ${activeTab === "register" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-900"}`} onClick={() => setActiveTab("register")}>
                Register
              </button>
            </div>

            <div className="mt-8 text-left">
              <p className="section-kicker">Welcome</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">{activeTab === "login" ? "Access your workspace" : "Create your account"}</h2>
              <p className="mt-3 text-sm leading-6 text-slate-500">{activeTab === "login" ? "Enter your credentials to continue." : "Fill in the correct role and profile information to begin."}</p>
            </div>

            <form className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2" onSubmit={handleSubmit}>
              {activeTab === "register" ? (
                <>
                  <label className="grid gap-2">
                    <span className="text-sm font-medium text-slate-700">Full Name</span>
                    <input className={inputClass} value={registerValues.name} onChange={(event) => setRegisterValues((current) => ({ ...current, name: event.target.value }))} placeholder="Enter full name" required />
                  </label>
                  <label className="grid gap-2">
                    <span className="text-sm font-medium text-slate-700">Role</span>
                    <select className={inputClass} value={registerValues.role} onChange={(event) => setRegisterValues((current) => ({ ...current, role: event.target.value }))}>
                      <option value="student">Student</option>
                      <option value="faculty">Faculty</option>
                      <option value="hod">HOD</option>
                    </select>
                  </label>
                </>
              ) : null}

              <label className="grid gap-2">
                <span className="text-sm font-medium text-slate-700">Email</span>
                <input className={inputClass} type="email" value={activeTab === "login" ? loginValues.email : registerValues.email} onChange={(event) => activeTab === "login" ? setLoginValues((current) => ({ ...current, email: event.target.value })) : setRegisterValues((current) => ({ ...current, email: event.target.value }))} placeholder="name@campus.edu" required />
              </label>

              <label className="grid gap-2">
                <span className="text-sm font-medium text-slate-700">Password</span>
                <input className={inputClass} type="password" value={activeTab === "login" ? loginValues.password : registerValues.password} onChange={(event) => activeTab === "login" ? setLoginValues((current) => ({ ...current, password: event.target.value })) : setRegisterValues((current) => ({ ...current, password: event.target.value }))} placeholder="Enter password" required />
              </label>

              {activeTab === "register" && registerValues.role === "student" ? (
                <>
                  <label className="grid gap-2">
                    <span className="text-sm font-medium text-slate-700">Year</span>
                    <select className={inputClass} value={registerValues.year} onChange={(event) => setRegisterValues((current) => ({ ...current, year: event.target.value }))}>
                      <option value="FE">FE</option>
                      <option value="SE">SE</option>
                      <option value="TE">TE</option>
                      <option value="BE">BE</option>
                    </select>
                  </label>
                  <label className="grid gap-2">
                    <span className="text-sm font-medium text-slate-700">Roll Number</span>
                    <input className={inputClass} value={registerValues.rollNo} onChange={(event) => setRegisterValues((current) => ({ ...current, rollNo: event.target.value }))} placeholder="FE-001" required />
                  </label>
                  <label className="grid gap-2 md:col-span-2">
                    <span className="text-sm font-medium text-slate-700">Branch</span>
                    <input className={inputClass} value={registerValues.branch} onChange={(event) => setRegisterValues((current) => ({ ...current, branch: event.target.value }))} placeholder="Computer Engineering" required />
                  </label>
                </>
              ) : null}

              {activeTab === "register" && (registerValues.role === "faculty" || registerValues.role === "hod") ? (
                <label className="grid gap-2 md:col-span-2">
                  <span className="text-sm font-medium text-slate-700">Department</span>
                  <input className={inputClass} value={registerValues.department} onChange={(event) => setRegisterValues((current) => ({ ...current, department: event.target.value }))} placeholder="Computer Engineering" required />
                </label>
              ) : null}

              {error ? <p className="text-sm font-medium text-rose-600 md:col-span-2">{error}</p> : null}

              <div className="md:col-span-2 flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-slate-500">{activeTab === "login" ? "Don't have an account?" : "Already have an account?"}</p>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <button type="button" className="btn-secondary" onClick={() => setActiveTab((current) => (current === "login" ? "register" : "login"))}>
                    {activeTab === "login" ? "Sign up" : "Sign in"}
                  </button>
                  <button type="submit" className="btn-primary" disabled={submitting}>
                    {submitting ? "Please wait..." : activeTab === "login" ? "Login" : "Register"}
                  </button>
                </div>
              </div>
            </form>
          </div>

          <div className="mt-8 text-center text-sm font-medium text-slate-500">Scroll down to explore the platform modules</div>
        </div>
      </section>

      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-6xl gap-8">
          <div className="max-w-3xl">
            <p className="section-kicker">Portal Overview</p>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">Simple modules, one purpose per page.</h2>
            <p className="mt-4 text-base leading-7 text-slate-600">The interface is organised into assessment, statistics, AI summary, certificate, job readiness, and HOD management views with calmer spacing and a simpler hierarchy.</p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            {[
              ["Faculty Assessment", "Evaluate students year-wise and submit marks through a clear scoring flow."],
              ["Statistics View", "Review performance data with fewer distractions and easier scanning."],
              ["AI Summary", "Open focused guidance cards with strengths, gaps, and faculty notes."],
              ["HOD Control", "Manage faculty and students while keeping oversight of institution-wide data."],
            ].map(([title, description]) => (
              <article key={title} className="card-surface p-6">
                <h3 className="text-lg font-semibold tracking-tight text-slate-900">{title}</h3>
                <p className="mt-3 text-sm leading-6 text-slate-500">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}


