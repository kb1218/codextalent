function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function round(value) {
  return Math.round(Number(value) || 0);
}

function mean(values) {
  if (!values.length) return 0;
  return values.reduce((total, value) => total + value, 0) / values.length;
}

function getParameterValue(analytics, id) {
  return analytics.parameters.find((item) => item.id === id)?.value || 0;
}

function getReadinessBand(score) {
  if (score >= 85) return "Placement Ready";
  if (score >= 75) return "Almost Ready";
  if (score >= 60) return "Developing";
  return "Needs Strong Improvement";
}

export function buildJobReadinessInsight(targetAnalytics, dataset) {
  if (targetAnalytics.student.year !== "BE") {
    return null;
  }

  const institutionAverage = round(mean(dataset.map((item) => item.metrics.overallAverage)));
  const sameYearStudents = dataset.filter((item) => item.student.year === "BE");
  const yearAverage = round(mean(sameYearStudents.map((item) => item.metrics.overallAverage)));
  const teacherAverage = targetAnalytics.metrics.overallAverage;
  const benchmarkAverage = round((institutionAverage + yearAverage) / 2);

  const skillBlend = round(
    mean([
      getParameterValue(targetAnalytics, "technicalSkills"),
      getParameterValue(targetAnalytics, "problemSolving"),
      getParameterValue(targetAnalytics, "communicationSkills"),
      getParameterValue(targetAnalytics, "criticalThinking"),
      getParameterValue(targetAnalytics, "teamwork"),
    ]),
  );

  const facultyCoverageScore = clamp(40 + targetAnalytics.metrics.facultyCount * 15, 40, 100);
  const benchmarkDelta = teacherAverage - benchmarkAverage;

  const readinessPercentage = clamp(
    round(
      teacherAverage * 0.45 +
        skillBlend * 0.3 +
        yearAverage * 0.15 +
        institutionAverage * 0.05 +
        facultyCoverageScore * 0.05 +
        benchmarkDelta * 0.12,
    ),
    0,
    100,
  );

  const improvementRules = [
    {
      key: "technicalSkills",
      threshold: 80,
      message: "Strengthen technical skills with more coding practice, mock interviews, and project implementation sessions.",
    },
    {
      key: "problemSolving",
      threshold: 78,
      message: "Improve problem solving through aptitude drills, algorithm practice, and timed case-based exercises.",
    },
    {
      key: "communicationSkills",
      threshold: 78,
      message: "Work on communication through presentation practice, HR mock rounds, and concise written reporting.",
    },
    {
      key: "criticalThinking",
      threshold: 76,
      message: "Develop critical thinking with debugging reviews, system reasoning tasks, and structured analysis exercises.",
    },
    {
      key: "teamwork",
      threshold: 75,
      message: "Improve teamwork by taking active responsibility in group projects and collaborative technical tasks.",
    },
  ];

  const improvements = improvementRules
    .filter((rule) => getParameterValue(targetAnalytics, rule.key) < rule.threshold)
    .map((rule) => rule.message);

  if (teacherAverage < benchmarkAverage) {
    improvements.push(`Current overall average is below the BE and institution benchmark of ${benchmarkAverage}/100, so focus on raising core placement-oriented skills consistently.`);
  }

  if (targetAnalytics.metrics.assessmentCount < 2) {
    improvements.push("More faculty assessments will make the readiness score more reliable, so request additional evaluation coverage where possible.");
  }

  if (!improvements.length) {
    improvements.push("Maintain placement readiness by continuing advanced technical projects, aptitude preparation, and interview communication practice.");
  }

  return {
    available: true,
    percentage: readinessPercentage,
    band: getReadinessBand(readinessPercentage),
    teacherAverage,
    yearAverage,
    institutionAverage,
    benchmarkAverage,
    skillBlend,
    facultyCoverageScore,
    benchmarkDelta,
    improvements: improvements.slice(0, 5),
    explanation: "Job readiness is calculated from the average of all faculty assessments, BE-year benchmark, institution-wide benchmark across all years, and placement-focused skill scores.",
  };
}
