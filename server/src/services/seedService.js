import { User } from "../models/User.js";
import { Assessment } from "../models/Assessment.js";
import { buildSummary } from "../utils/aiSummary.js";

const demoUsers = [
  {
    name: "Dr. Aditi Sharma",
    email: "hod@campus.edu",
    password: "Hod@123",
    role: "hod",
    department: "Computer Engineering",
  },
  {
    name: "Prof. Meera Joshi",
    email: "faculty@campus.edu",
    password: "Faculty@123",
    role: "faculty",
    department: "Computer Engineering",
  },
  {
    name: "Prof. Rohan Kulkarni",
    email: "rohan.faculty@campus.edu",
    password: "Faculty@123",
    role: "faculty",
    department: "Computer Engineering",
  },
  {
    name: "Aarav Patil",
    email: "student@campus.edu",
    password: "Student@123",
    role: "student",
    year: "FE",
    rollNo: "FE-101",
    branch: "Computer Engineering",
  },
  {
    name: "Siya Kulkarni",
    email: "siya.se@campus.edu",
    password: "Student@123",
    role: "student",
    year: "SE",
    rollNo: "SE-204",
    branch: "Computer Engineering",
  },
];

const demoAssessments = [
  {
    studentEmail: "student@campus.edu",
    facultyEmail: "faculty@campus.edu",
    scores: {
      academics: 84,
      leadership: 72,
      criticalThinking: 81,
      teamwork: 88,
      problemSolving: 79,
      technicalSkills: 85,
      communicationSkills: 76,
    },
  },
  {
    studentEmail: "siya.se@campus.edu",
    facultyEmail: "rohan.faculty@campus.edu",
    scores: {
      academics: 78,
      leadership: 83,
      criticalThinking: 80,
      teamwork: 86,
      problemSolving: 82,
      technicalSkills: 77,
      communicationSkills: 84,
    },
  },
];

function calculateAverage(scores) {
  const values = Object.values(scores).map(Number);
  return Math.round(values.reduce((total, value) => total + value, 0) / values.length);
}

export async function seedDemoData() {
  const existingUsers = await User.countDocuments();
  if (existingUsers > 0) {
    return;
  }

  const createdUsers = [];
  for (const user of demoUsers) {
    const created = await User.create(user);
    createdUsers.push(created);
  }

  for (const entry of demoAssessments) {
    const student = createdUsers.find((user) => user.email === entry.studentEmail);
    const faculty = createdUsers.find((user) => user.email === entry.facultyEmail);
    const summaryBundle = buildSummary(entry.scores, student.name);

    await Assessment.create({
      student: student.id,
      faculty: faculty.id,
      year: student.year,
      scores: entry.scores,
      average: calculateAverage(entry.scores),
      summary: summaryBundle.summary,
      strength: summaryBundle.strength,
      focus: summaryBundle.focus,
    });
  }

  console.log("Demo data seeded successfully.");
}
