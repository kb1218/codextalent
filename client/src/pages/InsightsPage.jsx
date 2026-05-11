import { useEffect, useState } from "react";
import { analyticsApi, usersApi } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { years } from "../data/appConfig";
import StudentAnalyticsPanel from "../components/StudentAnalyticsPanel";

export default function InsightsPage() {
  const { token } = useAuth();
  const [year, setYear] = useState("FE");
  const [students, setStudents] = useState([]);
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadStudents() {
      setLoading(true);
      setError("");
      try {
        const response = await usersApi.getStudents(token, year);
        setStudents(response.users);
        setSelectedStudentId((current) => current || response.users[0]?.id || "");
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
      if (!selectedStudentId) return;
      try {
        const response = await analyticsApi.student(token, selectedStudentId);
        setAnalytics(response);
      } catch (loadError) {
        setError(loadError.message);
      }
    }

    loadAnalytics();
  }, [token, selectedStudentId]);

  return (
    <div className="content-stack">
      <section className="panel fade-slide">
        <div className="card-head compact">
          <div>
            <span className="section-tag">Student Explorer</span>
            <h3>Open analytics by year</h3>
          </div>
        </div>
        <div className="tab-strip">
          {years.map((entry) => (
            <button
              key={entry}
              type="button"
              className={`year-pill ${year === entry ? "active" : ""}`}
              onClick={() => {
                setYear(entry);
                setSelectedStudentId("");
              }}
            >
              <strong>{entry}</strong>
            </button>
          ))}
        </div>
      </section>

      {loading ? <div className="page-loader">Loading student insights...</div> : null}
      {error ? <div className="panel empty-state">{error}</div> : null}

      <section className="two-column-grid align-start">
        <article className="panel fade-slide">
          <div className="card-head compact">
            <div>
              <span className="section-tag">Students</span>
              <h3>{year} Academic Records</h3>
            </div>
          </div>
          <div className="list-stack student-stack">
            {students.map((student) => (
              <button
                key={student.id}
                type="button"
                className={`student-item ${selectedStudentId === student.id ? "active" : ""}`}
                onClick={() => setSelectedStudentId(student.id)}
              >
                <div>
                  <strong>{student.name}</strong>
                  <p>{student.rollNo}</p>
                </div>
                <span className="soft-chip">{student.year}</span>
              </button>
            ))}
          </div>
        </article>

        <div>{analytics ? <StudentAnalyticsPanel analytics={analytics} /> : null}</div>
      </section>
    </div>
  );
}


