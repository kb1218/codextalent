import { User } from "../models/User.js";
import { Assessment } from "../models/Assessment.js";
import { createApiError } from "../utils/createApiError.js";

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

export async function getFaculty(req, res, next) {
  try {
    const faculty = await User.find({ role: "faculty" });
    res.json({ users: faculty.map((user) => user.toSafeObject()) });
  } catch (error) {
    next(error);
  }
}

export async function getStudents(req, res, next) {
  try {
    const filter = { role: "student" };
    if (req.query.year) {
      filter.year = req.query.year;
    }

    const students = await User.find(filter);
    res.json({ users: students.map((user) => user.toSafeObject()) });
  } catch (error) {
    next(error);
  }
}

export async function createFaculty(req, res, next) {
  try {
    const { name, email, password, department } = req.body;
    if (!name || !email || !password || !department) {
      throw createApiError(400, "Name, email, password, and department are required.");
    }

    const existing = await User.findOne({ email: normalizeEmail(email) });
    if (existing) {
      throw createApiError(409, "A user with this email already exists.");
    }

    const user = await User.create({
      name,
      email: normalizeEmail(email),
      password,
      role: "faculty",
      department,
    });

    res.status(201).json({ user: user.toSafeObject() });
  } catch (error) {
    next(error);
  }
}

export async function createStudent(req, res, next) {
  try {
    const { name, email, password, year, rollNo, branch } = req.body;
    if (!name || !email || !password || !year || !rollNo || !branch) {
      throw createApiError(400, "Name, email, password, year, roll number, and branch are required.");
    }

    const existing = await User.findOne({ email: normalizeEmail(email) });
    if (existing) {
      throw createApiError(409, "A user with this email already exists.");
    }

    const user = await User.create({
      name,
      email: normalizeEmail(email),
      password,
      role: "student",
      year,
      rollNo,
      branch,
      department: branch,
    });

    res.status(201).json({ user: user.toSafeObject() });
  } catch (error) {
    next(error);
  }
}

export async function removeUser(req, res, next) {
  try {
    const { id } = req.params;
    if (String(req.user.id) === id) {
      throw createApiError(400, "You cannot delete the account currently in use.");
    }

    const user = await User.findById(id);
    if (!user) {
      throw createApiError(404, "User not found.");
    }

    // CASCADE is set on FK so assessments are auto-deleted, but explicit call for clarity
    await Assessment.deleteMany({
      $or: [{ student: id }, { faculty: id }],
    });
    await User.deleteById(id);

    res.json({ message: "User removed successfully." });
  } catch (error) {
    next(error);
  }
}
