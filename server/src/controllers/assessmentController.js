import { Assessment } from "../models/Assessment.js";
import { User } from "../models/User.js";
import { createApiError } from "../utils/createApiError.js";
import { buildSummary } from "../utils/aiSummary.js";
import { aggregateStudentAnalytics, buildStudentAnalyticsDataset, enrichAnalyticsWithMl } from "../services/analyticsService.js";

function sanitizeScores(scores) {
  const normalized = {
    academics: Number(scores.academics),
    leadership: Number(scores.leadership),
    criticalThinking: Number(scores.criticalThinking),
    teamwork: Number(scores.teamwork),
    problemSolving: Number(scores.problemSolving),
    technicalSkills: Number(scores.technicalSkills),
    communicationSkills: Number(scores.communicationSkills),
  };

  for (const [key, value] of Object.entries(normalized)) {
    if (Number.isNaN(value) || value < 0 || value > 100) {
      throw createApiError(400, `Invalid score supplied for ${key}.`);
    }
  }

  return normalized;
}

function calculateAverage(scores) {
  const values = Object.values(scores).map(Number);
  return Math.round(values.reduce((total, value) => total + value, 0) / values.length);
}

export async function upsertAssessment(req, res, next) {
  try {
    const { studentId, scores } = req.body;
    if (!studentId || !scores) {
      throw createApiError(400, "studentId and scores are required.");
    }

    const student = await User.findById(studentId);
    if (!student || student.role !== "student") {
      throw createApiError(404, "Student not found.");
    }

    const sanitizedScores = sanitizeScores(scores);
    const summaryBundle = buildSummary(sanitizedScores, student.name);
    const average = calculateAverage(sanitizedScores);

    const assessment = await Assessment.findOneAndUpdate(
      { student: student.id, faculty: req.user.id },
      {
        student: student.id,
        faculty: req.user.id,
        year: student.year,
        scores: sanitizedScores,
        average,
        summary: summaryBundle.summary,
        strength: summaryBundle.strength,
        focus: summaryBundle.focus,
      }
    );

    res.json({ assessment });
  } catch (error) {
    next(error);
  }
}

export async function getStudentAssessments(req, res, next) {
  try {
    const { studentId } = req.params;

    if (req.user.role === "student" && String(req.user.id) !== studentId) {
      throw createApiError(403, "Students can only view their own assessments.");
    }

    const student = await User.findById(studentId);
    if (!student || student.role !== "student") {
      throw createApiError(404, "Student not found.");
    }

    const assessments = await Assessment.find({ student: studentId });
    const analytics = aggregateStudentAnalytics(student, assessments);
    const allStudents = await User.find({ role: "student" });
    const allAssessments = await Assessment.find({});
    const dataset = buildStudentAnalyticsDataset(allStudents, allAssessments);

    res.json(enrichAnalyticsWithMl(analytics, dataset));
  } catch (error) {
    next(error);
  }
}
