const scoreMeta = [
  { id: "academics", label: "Academics" },
  { id: "leadership", label: "Leadership" },
  { id: "criticalThinking", label: "Critical Thinking" },
  { id: "teamwork", label: "Team Work" },
  { id: "problemSolving", label: "Problem Solving" },
  { id: "technicalSkills", label: "Technical Skills" },
  { id: "communicationSkills", label: "Communication Skills" },
];

const guidanceByArea = {
  academics: "Strengthen subject revision plans, practice tests, and concept clarity every week.",
  leadership: "Take ownership in small team activities and volunteer for structured responsibility.",
  criticalThinking: "Work on case studies, reflective questions, and step-by-step reasoning exercises.",
  teamwork: "Participate more actively in collaborative assignments and peer review discussions.",
  problemSolving: "Solve practical scenarios regularly and document your solution approach clearly.",
  technicalSkills: "Spend more time on hands-on labs, implementation tasks, and technical demonstrations.",
  communicationSkills: "Improve written and verbal communication through presentations and concise reporting.",
};

function getBand(average) {
  if (average >= 90) return "Outstanding";
  if (average >= 80) return "Excellent";
  if (average >= 70) return "Good";
  if (average >= 60) return "Developing";
  return "Needs Attention";
}

export function buildSummary(scores, studentName = "The student") {
  const ordered = scoreMeta
    .map((item) => ({ ...item, value: Number(scores[item.id] || 0) }))
    .sort((left, right) => right.value - left.value);

  const top = ordered[0];
  const focus = ordered[ordered.length - 1];
  const average = Math.round(
    ordered.reduce((total, item) => total + item.value, 0) / ordered.length,
  );

  const summary = [
    `${studentName} is currently in the ${getBand(average)} performance band with an average of ${average}/100.`,
    `Strongest area is ${top.label} at ${top.value}/100. Keep building on this strength through consistent practice and advanced tasks.`,
  ];

  if (focus.value < 75) {
    summary.push(
      `Primary focus area is ${focus.label} at ${focus.value}/100. ${guidanceByArea[focus.id]}`,
    );
  } else {
    summary.push(
      `Performance is balanced across the current parameters. Improving ${focus.label} further can strengthen the overall academic profile.`,
    );
  }

  if (scores.teamwork < 75) {
    summary.push("Team participation needs more consistency because collaborative performance improves execution in projects and discussions.");
  }

  if (scores.communicationSkills < 75) {
    summary.push("Communication skills need attention through presentations, reporting, and regular articulation of ideas.");
  }

  if (summary.length < 5) {
    summary.push("Set one measurable academic goal and one behavioural goal every week to maintain visible progress.");
  }

  return {
    summary: summary.slice(0, 5),
    band: getBand(average),
    strength: top,
    focus,
    average,
    scoreMeta,
  };
}

export { getBand, scoreMeta };
