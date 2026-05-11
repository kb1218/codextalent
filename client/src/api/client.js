export const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

async function request(path, { method = "GET", body, token } = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.message || "Request failed.");
  }

  return payload;
}

export const authApi = {
  login: (body) => request("/auth/login", { method: "POST", body }),
  register: (body) => request("/auth/register", { method: "POST", body }),
  me: (token) => request("/auth/me", { token }),
};

export const usersApi = {
  getStudents: (token, year) =>
    request(`/users/students${year ? `?year=${year}` : ""}`, { token }),
  getFaculty: (token) => request("/users/faculty", { token }),
  addFaculty: (token, body) => request("/users/faculty", { method: "POST", body, token }),
  addStudent: (token, body) => request("/users/students", { method: "POST", body, token }),
  remove: (token, userId) => request(`/users/${userId}`, { method: "DELETE", token }),
};

export const assessmentApi = {
  save: (token, body) => request("/assessments", { method: "POST", body, token }),
  getStudent: (token, studentId) => request(`/assessments/student/${studentId}`, { token }),
};

export const analyticsApi = {
  overview: (token) => request("/analytics/overview", { token }),
  mine: (token) => request("/analytics/me", { token }),
  student: (token, studentId) => request(`/analytics/student/${studentId}`, { token }),
  certificate: (token, studentId) => request(`/analytics/certificate/${studentId}`, { token }),
};
