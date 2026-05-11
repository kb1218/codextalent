import { useEffect, useMemo, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getNavigationItems } from "../data/appConfig";

const pageTitles = {
  "/dashboard/overview": "Overview",
  "/dashboard/assess": "Assess Students",
  "/dashboard/statistics": "Statistics",
  "/dashboard/ai-summary": "AI Summary",
  "/dashboard/job-readiness": "Job Readiness",
  "/dashboard/manage-faculty": "Manage Faculty",
  "/dashboard/manage-students": "Manage Students",
  "/dashboard/certificate": "Certificate",
};

function IconWrapper({ children, active = false }) {
  return (
    <span className={`grid h-10 w-10 place-items-center rounded-2xl border ${active ? "border-blue-200 bg-blue-50 text-blue-700" : "border-slate-200 bg-white text-slate-500"}`}>
      {children}
    </span>
  );
}

function HomeIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4"><path strokeLinecap="round" strokeLinejoin="round" d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-9.5Z" /></svg>;
}

function ChartIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4"><path strokeLinecap="round" strokeLinejoin="round" d="M5 20V10m7 10V4m7 16v-7" /></svg>;
}

function SparkIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4"><path strokeLinecap="round" strokeLinejoin="round" d="m12 3 1.8 4.7L18.5 9l-4.7 1.3L12 15l-1.8-4.7L5.5 9l4.7-1.3L12 3Z" /></svg>;
}

function UsersIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4"><path strokeLinecap="round" strokeLinejoin="round" d="M16 19a4 4 0 0 0-8 0m12 0a4 4 0 0 0-3-3.87M4 19a4 4 0 0 1 3-3.87M16 7a3 3 0 1 1 0 6 3 3 0 0 1 0-6ZM8 8a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z" /></svg>;
}

function ClipboardIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4"><path strokeLinecap="round" strokeLinejoin="round" d="M9 4h6m-7 3h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Zm1-3h4a1 1 0 0 1 1 1v2h-6V5a1 1 0 0 1 1-1Z" /></svg>;
}

function CertificateIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4"><path strokeLinecap="round" strokeLinejoin="round" d="M7 4h10a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm3 12 2 4 2-4" /></svg>;
}

function BriefcaseIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4"><path strokeLinecap="round" strokeLinejoin="round" d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2m-9 3h14m-14 0v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7m-14 0V9a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v1" /></svg>;
}

function MenuIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5"><path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16M4 12h16M4 17h16" /></svg>;
}

function getIcon(label) {
  if (label.includes("Overview")) return <HomeIcon />;
  if (label.includes("Assess")) return <ClipboardIcon />;
  if (label.includes("Statistics")) return <ChartIcon />;
  if (label.includes("AI")) return <SparkIcon />;
  if (label.includes("Job")) return <BriefcaseIcon />;
  if (label.includes("Faculty") || label.includes("Student")) return <UsersIcon />;
  if (label.includes("Certificate")) return <CertificateIcon />;
  return <HomeIcon />;
}

function SidebarContent({ user, onNavigate, onLogout }) {
  const navItems = getNavigationItems(user);
  const initials = useMemo(() => user.name.split(" ").map((item) => item[0]).join("").slice(0, 2).toUpperCase(), [user.name]);

  return (
    <div className="flex h-full flex-col gap-6 rounded-3xl border border-slate-200 bg-white/85 p-5 shadow-sm backdrop-blur-sm">
      <div className="flex items-center gap-3">
        <div className="grid h-12 w-12 place-items-center rounded-2xl bg-slate-900 text-sm font-bold text-white">TI</div>
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-slate-900">Talent-IQ</h2>
          <p className="mt-1 text-sm text-slate-500">Student assessment platform</p>
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-slate-50/90 p-4">
        <p className="section-kicker">Logged In As</p>
        <div className="mt-3 flex items-center gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-white text-sm font-bold text-slate-900 shadow-sm">{initials}</div>
          <div>
            <h3 className="text-lg font-semibold text-slate-900">{user.name}</h3>
            <p className="text-sm uppercase tracking-[0.18em] text-slate-500">{user.role}</p>
          </div>
        </div>
      </div>

      <nav className="grid gap-2">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            className={({ isActive }) => `nav-link-dashboard ${isActive ? "nav-link-dashboard-active" : ""}`}
          >
            {({ isActive }) => (
              <>
                <IconWrapper active={isActive}>{getIcon(item.label)}</IconWrapper>
                <div className="min-w-0 flex-1">
                  <span className="block truncate">{item.label}</span>
                </div>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <button type="button" className="btn-secondary mt-auto w-full" onClick={onLogout}>
        Logout
      </button>
    </div>
  );
}

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <div className="app-shell px-3 py-3 sm:px-4 lg:px-6 lg:py-6">
      {sidebarOpen ? <div className="fixed inset-0 z-40 bg-slate-900/30 lg:hidden" onClick={() => setSidebarOpen(false)} /> : null}

      <div className="mx-auto grid min-h-[calc(100vh-24px)] max-w-[1600px] lg:grid-cols-[272px_minmax(0,1fr)] lg:gap-6">
        <div className="fixed inset-y-0 left-0 z-50 w-[290px] p-4 lg:hidden">
          <div className={`h-full transform transition duration-200 ${sidebarOpen ? "translate-x-0" : "-translate-x-[120%]"}`}>
            <SidebarContent user={user} onNavigate={() => setSidebarOpen(false)} onLogout={handleLogout} />
          </div>
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-6 h-[calc(100vh-48px)]">
            <SidebarContent user={user} onNavigate={() => {}} onLogout={handleLogout} />
          </div>
        </aside>

        <main className="min-w-0">
          <div className="mb-4 flex items-center justify-between rounded-3xl border border-white/70 bg-white/80 px-4 py-4 shadow-sm backdrop-blur-sm lg:hidden">
            <button type="button" className="grid h-11 w-11 place-items-center rounded-2xl border border-slate-200 bg-white text-slate-700" onClick={() => setSidebarOpen(true)}>
              <MenuIcon />
            </button>
            <div className="text-right">
              <p className="section-kicker">Workspace</p>
              <h1 className="mt-2 text-lg font-semibold text-slate-900">{pageTitles[location.pathname] || "Workspace"}</h1>
            </div>
          </div>

          <header className="overflow-hidden rounded-[36px] border border-white/70 bg-white/80 px-6 py-6 shadow-sm backdrop-blur-sm sm:px-8 sm:py-7">
            <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
              <div>
                <p className="section-kicker">Dashboard</p>
                <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">{pageTitles[location.pathname] || "Workspace"}</h1>
                <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500">A clean workspace with simpler sections, softer gradients, and clearer student records.</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-blue-600">{user.role}</p>
                  <p className="mt-2 text-sm text-slate-500">{user.email}</p>
                </div>
                <div className="grid h-12 w-12 place-items-center rounded-2xl border border-slate-200 bg-slate-50 text-sm font-bold text-slate-900">
                  {user.name.charAt(0).toUpperCase()}
                </div>
              </div>
            </div>
          </header>

          <div className="mt-6">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
