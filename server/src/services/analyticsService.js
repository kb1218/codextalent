import { scoreMeta, buildSummary } from "../utils/aiSummary.js";
import { buildInstitutionMlSummary, buildMlInsights } from "./mlInsightsService.js";
import { buildJobReadinessInsight } from "./jobReadinessService.js";

export function formatAssessmentRecord(assessment) {
  return {
    id: assessment.id,
    faculty: assessment.faculty
      ? {
          id: assessment.faculty.id,
          name: assessment.faculty.name,
          email: assessment.faculty.email,
          department: assessment.faculty.department,
        }
      : null,
    student: assessment.student
      ? {
          id: assessment.student.id,
          name: assessment.student.name,
          year: assessment.student.year,
          rollNo: assessment.student.rollNo,
          branch: assessment.student.branch,
        }
      : null,
    scores: assessment.scores,
    average: assessment.average,
    summary: assessment.summary,
    strength: assessment.strength,
    focus: assessment.focus,
    updatedAt: assessment.updatedAt,
  };
}

export function aggregateStudentAnalytics(student, assessments) {
  if (!assessments.length) {
    const zeroScores = Object.fromEntries(scoreMeta.map((item) => [item.id, 0]));
    const summaryBundle = buildSummary(zeroScores, student.name);

    return {
      student: student.toSafeObject(),
      metrics: {
        overallAverage: 0,
        assessmentCount: 0,
        facultyCount: 0,
        performanceBand: summaryBundle.band,
      },
      parameters: scoreMeta.map((item) => ({ ...item, value: 0 })),
      assessments: [],
      summary: summaryBundle.summary,
      strength: summaryBundle.strength,
      focus: summaryBundle.focus,
    };
  }

  const totals = scoreMeta.reduce((accumulator, item) => {
    accumulator[item.id] = 0;
    return accumulator;
  }, {});

  for (const assessment of assessments) {
    for (const item of scoreMeta) {
      totals[item.id] += assessment.scores[item.id];
    }
  }

  const parameterAverages = scoreMeta.map((item) => ({
    ...item,
    value: Math.round(totals[item.id] / assessments.length),
  }));

  const aggregateScores = Object.fromEntries(parameterAverages.map((item) => [item.id, item.value]));
  const summaryBundle = buildSummary(aggregateScores, student.name);
  const facultyIds = new Set(assessments.map((assessment) => String(assessment.faculty?.id || assessment.faculty)));

  return {
    student: student.toSafeObject(),
    metrics: {
      overallAverage: summaryBundle.average,
      assessmentCount: assessments.length,
      facultyCount: facultyIds.size,
      performanceBand: summaryBundle.band,
    },
    parameters: parameterAverages,
    assessments: assessments.map(formatAssessmentRecord),
    summary: summaryBundle.summary,
    strength: summaryBundle.strength,
    focus: summaryBundle.focus,
  };
}

export function buildStudentAnalyticsDataset(students, assessments) {
  const assessmentsByStudent = assessments.reduce((accumulator, assessment) => {
    const studentId = String(assessment.student?.id || assessment.student);
    if (!accumulator.has(studentId)) {
      accumulator.set(studentId, []);
    }
    accumulator.get(studentId).push(assessment);
    return accumulator;
  }, new Map());

  return students.map((student) => {
    const studentId = String(student.id);
    const studentAssessments = (assessmentsByStudent.get(studentId) || []).slice().sort((left, right) => new Date(right.updatedAt || 0) - new Date(left.updatedAt || 0));
    return aggregateStudentAnalytics(student, studentAssessments);
  });
}

export function enrichAnalyticsWithMl(targetAnalytics, dataset) {
  return {
    ...targetAnalytics,
    mlInsights: buildMlInsights(targetAnalytics, dataset),
    jobReadiness: buildJobReadinessInsight(targetAnalytics, dataset),
  };
}

export function buildOverview(users, assessments) {
  const students = users.filter((user) => user.role === "student");
  const faculty = users.filter((user) => user.role === "faculty");
  const analytics = buildStudentAnalyticsDataset(students, assessments);

  const overallAverage = analytics.length
    ? Math.round(analytics.reduce((total, item) => total + item.metrics.overallAverage, 0) / analytics.length)
    : 0;

  const years = ["FE", "SE", "TE", "BE"];
  const yearAverages = years.map((year) => {
    const yearStudents = analytics.filter((item) => item.student.year === year);
    const average = yearStudents.length
      ? Math.round(yearStudents.reduce((total, item) => total + item.metrics.overallAverage, 0) / yearStudents.length)
      : 0;

    return {
      year,
      average,
      count: yearStudents.length,
    };
  });

  const topStudents = analytics
    .slice()
    .sort((left, right) => right.metrics.overallAverage - left.metrics.overallAverage)
    .slice(0, 5)
    .map((item) => ({
      id: item.student.id,
      name: item.student.name,
      year: item.student.year,
      rollNo: item.student.rollNo,
      average: item.metrics.overallAverage,
      band: item.metrics.performanceBand,
    }));

  return {
    stats: {
      totalStudents: students.length,
      totalFaculty: faculty.length,
      totalAssessments: assessments.length,
      overallAverage,
    },
    yearAverages,
    topStudents,
    mlSummary: buildInstitutionMlSummary(analytics),
  };
}
