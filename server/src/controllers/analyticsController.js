import { User } from "../models/User.js";
import { Assessment } from "../models/Assessment.js";
import { buildOverview, buildStudentAnalyticsDataset, enrichAnalyticsWithMl } from "../services/analyticsService.js";
import { createApiError } from "../utils/createApiError.js";

async function loadAssessmentDataset() {
  const students = await User.find({ role: "student" });
  const assessments = await Assessment.find({});

  return {
    students,
    assessments,
    analyticsDataset: buildStudentAnalyticsDataset(students, assessments),
  };
}

export async function getOverview(req, res, next) {
  try {
    const users = await User.find({});
    const assessments = await Assessment.find({});

    res.json(buildOverview(users, assessments));
  } catch (error) {
    next(error);
  }
}

export async function getMyAnalytics(req, res, next) {
  try {
    if (req.user.role !== "student") {
      throw createApiError(403, "This route is only available for students.");
    }

    const { analyticsDataset } = await loadAssessmentDataset();
    const analytics = analyticsDataset.find(
      (item) => String(item.student.id) === String(req.user.id)
    );

    if (!analytics) {
      throw createApiError(404, "Student analytics not found.");
    }

    res.json(enrichAnalyticsWithMl(analytics, analyticsDataset));
  } catch (error) {
    next(error);
  }
}

export async function getStudentAnalytics(req, res, next) {
  try {
    const { studentId } = req.params;

    if (req.user.role === "student" && String(req.user.id) !== studentId) {
      throw createApiError(403, "Students can only view their own analytics.");
    }

    const { analyticsDataset } = await loadAssessmentDataset();
    const analytics = analyticsDataset.find(
      (item) => String(item.student.id) === String(studentId)
    );

    if (!analytics) {
      throw createApiError(404, "Student not found.");
    }

    res.json(enrichAnalyticsWithMl(analytics, analyticsDataset));
  } catch (error) {
    next(error);
  }
}

export async function getCertificate(req, res, next) {
  try {
    const targetId =
      req.user.role === "student" ? String(req.user.id) : req.params.studentId;
    const { analyticsDataset } = await loadAssessmentDataset();
    const analytics = analyticsDataset.find(
      (item) => String(item.student.id) === targetId
    );

    if (!analytics) {
      throw createApiError(404, "Student not found.");
    }

    const enrichedAnalytics = enrichAnalyticsWithMl(analytics, analyticsDataset);
    res.json({
      certificate: {
        student: enrichedAnalytics.student,
        metrics: enrichedAnalytics.metrics,
        parameters: enrichedAnalytics.parameters,
        summary: enrichedAnalytics.summary,
        assessments: enrichedAnalytics.assessments,
        mlInsights: enrichedAnalytics.mlInsights,
      },
    });
  } catch (error) {
    next(error);
  }
}
