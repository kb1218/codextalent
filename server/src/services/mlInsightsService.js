import { scoreMeta } from "../utils/aiSummary.js";

const CLUSTER_LABELS = ["Emerging Talent", "Consistent Talent", "High Impact Talent"];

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

function sigmoid(value) {
  return 1 / (1 + Math.exp(-value));
}

function dot(left, right) {
  return left.reduce((total, value, index) => total + value * right[index], 0);
}

function euclideanDistance(left, right) {
  return Math.sqrt(left.reduce((total, value, index) => total + (value - right[index]) ** 2, 0));
}

function averageVectors(vectors, fallback) {
  if (!vectors.length) return fallback.slice();
  return vectors[0].map((_, index) => mean(vectors.map((vector) => vector[index])));
}

function getParameterValue(analytics, id) {
  return analytics.parameters.find((item) => item.id === id)?.value || 0;
}

function buildRegressionInsight(analytics) {
  const orderedAssessments = analytics.assessments
    .slice()
    .sort((left, right) => new Date(left.updatedAt || 0) - new Date(right.updatedAt || 0));

  const y = orderedAssessments.map((item) => Number(item.average || 0));
  if (y.length < 2) {
    return {
      algorithm: "Linear Regression",
      predictedNextAverage: analytics.metrics.overallAverage,
      trend: "Stable",
      confidence: 38,
      basedOnAssessments: y.length,
      expectedDelta: 0,
      explanation: "More historical assessments are needed for a stronger prediction, so the current average is used as the baseline forecast.",
    };
  }

  const x = y.map((_, index) => index + 1);
  const meanX = mean(x);
  const meanY = mean(y);
  const numerator = x.reduce((total, value, index) => total + (value - meanX) * (y[index] - meanY), 0);
  const denominator = x.reduce((total, value) => total + (value - meanX) ** 2, 0) || 1;
  const slope = numerator / denominator;
  const intercept = meanY - slope * meanX;
  const nextPoint = intercept + slope * (y.length + 1);
  const predictedNextAverage = clamp(round(nextPoint), 0, 100);
  const predictions = x.map((value) => intercept + slope * value);
  const totalVariance = y.reduce((total, value) => total + (value - meanY) ** 2, 0);
  const residualVariance = y.reduce((total, value, index) => total + (value - predictions[index]) ** 2, 0);
  const rSquared = totalVariance ? 1 - residualVariance / totalVariance : 0.2;
  const confidence = round(clamp(rSquared, 0.2, 0.95) * 100);
  const expectedDelta = predictedNextAverage - y[y.length - 1];

  let trend = "Stable";
  if (slope > 1) trend = "Upward";
  if (slope < -1) trend = "Downward";

  return {
    algorithm: "Linear Regression",
    predictedNextAverage,
    trend,
    confidence,
    basedOnAssessments: y.length,
    expectedDelta,
    explanation: `Linear Regression uses the sequence of faculty assessment averages to estimate the next likely performance point. Current slope is ${slope.toFixed(2)}.` ,
  };
}

function buildClusterVector(analytics) {
  return [
    analytics.metrics.overallAverage / 100,
    getParameterValue(analytics, "academics") / 100,
    getParameterValue(analytics, "criticalThinking") / 100,
    getParameterValue(analytics, "problemSolving") / 100,
    getParameterValue(analytics, "technicalSkills") / 100,
    getParameterValue(analytics, "communicationSkills") / 100,
  ];
}

function initializeCentroids(samples, clusterCount) {
  const sorted = samples.slice().sort((left, right) => left.analytics.metrics.overallAverage - right.analytics.metrics.overallAverage);
  return Array.from({ length: clusterCount }, (_, index) => {
    const sampleIndex = Math.min(
      sorted.length - 1,
      Math.round((index * (sorted.length - 1)) / Math.max(clusterCount - 1, 1)),
    );
    return sorted[sampleIndex].vector.slice();
  });
}

function runKMeans(samples, clusterCount) {
  if (!samples.length) {
    return { assignments: [], centroids: [] };
  }

  if (clusterCount === 1) {
    return {
      assignments: samples.map(() => 0),
      centroids: [averageVectors(samples.map((sample) => sample.vector), samples[0].vector)],
    };
  }

  let centroids = initializeCentroids(samples, clusterCount);
  let assignments = new Array(samples.length).fill(0);

  for (let iteration = 0; iteration < 12; iteration += 1) {
    assignments = samples.map((sample) => {
      let bestIndex = 0;
      let bestDistance = Number.POSITIVE_INFINITY;
      centroids.forEach((centroid, index) => {
        const distance = euclideanDistance(sample.vector, centroid);
        if (distance < bestDistance) {
          bestDistance = distance;
          bestIndex = index;
        }
      });
      return bestIndex;
    });

    const nextCentroids = centroids.map((centroid, index) => {
      const members = samples.filter((_, sampleIndex) => assignments[sampleIndex] === index).map((sample) => sample.vector);
      return averageVectors(members, centroid);
    });

    const hasChanged = nextCentroids.some((centroid, index) => euclideanDistance(centroid, centroids[index]) > 0.0001);
    centroids = nextCentroids;
    if (!hasChanged) break;
  }

  return { assignments, centroids };
}

function buildClusterInsight(targetAnalytics, dataset) {
  const samples = dataset.map((analytics) => ({
    analytics,
    id: String(analytics.student.id),
    vector: buildClusterVector(analytics),
  }));

  const clusterCount = Math.max(1, Math.min(3, samples.length));
  const { assignments, centroids } = runKMeans(samples, clusterCount);
  const rankedClusters = centroids
    .map((centroid, index) => ({ index, score: centroid[0] }))
    .sort((left, right) => left.score - right.score);

  const clusterLabels = new Map(
    rankedClusters.map((item, rank) => [item.index, CLUSTER_LABELS[Math.min(rank, CLUSTER_LABELS.length - 1)]]),
  );

  const sampleIndex = samples.findIndex((sample) => sample.id === String(targetAnalytics.student.id));
  const assignedCluster = sampleIndex >= 0 ? assignments[sampleIndex] : 0;
  const cohortSize = assignments.filter((cluster) => cluster === assignedCluster).length || 1;
  const centroidOverall = round((centroids[assignedCluster]?.[0] || targetAnalytics.metrics.overallAverage / 100) * 100);

  return {
    algorithm: "K-Means",
    clusterId: assignedCluster + 1,
    label: clusterLabels.get(assignedCluster) || "Consistent Talent",
    cohortSize,
    centroidAverage: centroidOverall,
    explanation: `K-Means groups students with similar performance patterns across overall average, academics, critical thinking, problem solving, technical skills, and communication skills.`,
  };
}

function deriveRiskLabel(analytics) {
  const lowScores = analytics.parameters.filter((item) => item.value < 60).length;
  if (analytics.metrics.overallAverage < 55) return 1;
  if (analytics.focus?.value < 50) return 1;
  if (lowScores >= 3) return 1;
  return 0;
}

function buildRiskFeatures(analytics) {
  const lowScores = analytics.parameters.filter((item) => item.value < 60).length;
  return [
    1,
    (100 - analytics.metrics.overallAverage) / 100,
    (100 - getParameterValue(analytics, "academics")) / 100,
    (100 - getParameterValue(analytics, "problemSolving")) / 100,
    (100 - getParameterValue(analytics, "technicalSkills")) / 100,
    (100 - getParameterValue(analytics, "communicationSkills")) / 100,
    lowScores / scoreMeta.length,
    Math.max(0, 1 - analytics.metrics.assessmentCount / 4),
  ];
}

function trainLogisticRegression(samples) {
  if (!samples.length) {
    return [-1.4, 1.1, 0.9, 0.8, 0.8, 0.7, 0.9, 0.5];
  }

  const positives = samples.filter((sample) => sample.label === 1).length;
  const negatives = samples.length - positives;
  if (positives === 0 || negatives === 0) {
    return [-1.4, 1.1, 0.9, 0.8, 0.8, 0.7, 0.9, 0.5];
  }

  const featureCount = samples[0].features.length;
  const weights = new Array(featureCount).fill(0);
  weights[0] = Math.log(positives / negatives);
  const learningRate = 0.35;

  for (let iteration = 0; iteration < 900; iteration += 1) {
    const gradients = new Array(featureCount).fill(0);

    for (const sample of samples) {
      const prediction = sigmoid(dot(weights, sample.features));
      const error = prediction - sample.label;
      for (let index = 0; index < featureCount; index += 1) {
        gradients[index] += error * sample.features[index];
      }
    }

    for (let index = 0; index < featureCount; index += 1) {
      weights[index] -= (learningRate * gradients[index]) / samples.length;
    }
  }

  return weights;
}

function buildRiskInsight(targetAnalytics, dataset) {
  const samples = dataset.map((analytics) => ({
    features: buildRiskFeatures(analytics),
    label: deriveRiskLabel(analytics),
  }));

  const weights = trainLogisticRegression(samples);
  const probability = sigmoid(dot(weights, buildRiskFeatures(targetAnalytics)));
  const probabilityPercent = round(probability * 100);
  const riskLevel = probability >= 0.66 ? "High Risk" : probability >= 0.4 ? "Moderate Risk" : "Low Risk";
  const weakestAreas = targetAnalytics.parameters
    .slice()
    .sort((left, right) => left.value - right.value)
    .slice(0, 2)
    .map((item) => item.label);

  return {
    algorithm: "Logistic Regression",
    probability: probabilityPercent,
    level: riskLevel,
    drivers: weakestAreas,
    explanation: `Logistic Regression estimates the probability that a student may require intervention based on score gaps, low-score count, communication, technical skills, and assessment depth.`,
  };
}

export function buildMlInsights(targetAnalytics, dataset) {
  return {
    prediction: buildRegressionInsight(targetAnalytics),
    clustering: buildClusterInsight(targetAnalytics, dataset),
    risk: buildRiskInsight(targetAnalytics, dataset),
  };
}

export function buildInstitutionMlSummary(dataset) {
  if (!dataset.length) {
    return {
      algorithms: ["Linear Regression", "K-Means", "Logistic Regression"],
      predictionAverage: 0,
      highRiskCount: 0,
      clusterDistribution: [],
    };
  }

  const insights = dataset.map((analytics) => buildMlInsights(analytics, dataset));
  const clusterDistributionMap = insights.reduce((accumulator, insight) => {
    accumulator[insight.clustering.label] = (accumulator[insight.clustering.label] || 0) + 1;
    return accumulator;
  }, {});

  return {
    algorithms: ["Linear Regression", "K-Means", "Logistic Regression"],
    predictionAverage: round(mean(insights.map((insight) => insight.prediction.predictedNextAverage))),
    highRiskCount: insights.filter((insight) => insight.risk.level === "High Risk").length,
    clusterDistribution: Object.entries(clusterDistributionMap).map(([label, count]) => ({ label, count })),
  };
}
