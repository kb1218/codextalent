export const years = ["FE", "SE", "TE", "BE"];

export const scoreFields = [
  { id: "academics", label: "Academics" },
  { id: "leadership", label: "Leadership" },
  { id: "criticalThinking", label: "Critical Thinking" },
  { id: "teamwork", label: "Team Work" },
  { id: "problemSolving", label: "Problem Solving" },
  { id: "technicalSkills", label: "Technical Skills" },
  { id: "communicationSkills", label: "Communication Skills" },
];

export const navigationByRole = {
  student: [
    { to: "/dashboard/overview", label: "Overview" },
    { to: "/dashboard/statistics", label: "Statistics" },
    { to: "/dashboard/ai-summary", label: "AI Summary" },
    { to: "/dashboard/certificate", label: "Certificate" },
  ],
  faculty: [
    { to: "/dashboard/overview", label: "Overview" },
    { to: "/dashboard/assess", label: "Assess Students" },
    { to: "/dashboard/statistics", label: "Statistics" },
    { to: "/dashboard/ai-summary", label: "AI Summary" },
  ],
  hod: [
    { to: "/dashboard/overview", label: "Overview" },
    { to: "/dashboard/assess", label: "Assess Students" },
    { to: "/dashboard/statistics", label: "Statistics" },
    { to: "/dashboard/ai-summary", label: "AI Summary" },
    { to: "/dashboard/manage-faculty", label: "Manage Faculty" },
    { to: "/dashboard/manage-students", label: "Manage Students" },
  ],
};

export function isBeStudent(user) {
  return user?.role === "student" && user?.year === "BE";
}

export function getNavigationItems(user) {
  const items = navigationByRole[user?.role] ? [...navigationByRole[user.role]] : [];

  if (isBeStudent(user)) {
    const certificateIndex = items.findIndex((item) => item.to === "/dashboard/certificate");
    const jobReadinessItem = { to: "/dashboard/job-readiness", label: "Job Readiness" };

    if (certificateIndex >= 0) {
      items.splice(certificateIndex, 0, jobReadinessItem);
    } else {
      items.push(jobReadinessItem);
    }
  }

  return items;
}

export function getDefaultPath(role, user) {
  if (user) {
    return getNavigationItems(user)?.[0]?.to || "/dashboard/overview";
  }

  return navigationByRole[role]?.[0]?.to || "/dashboard/overview";
}
