import { User } from "../models/User.js";
import { createToken } from "../utils/createToken.js";
import { createApiError } from "../utils/createApiError.js";

function validateRegistration(body) {
  const { role, name, email, password, year, rollNo, branch, department } = body;

  if (!name || !email || !password || !role) {
    throw createApiError(400, "Name, email, password, and role are required.");
  }

  if (role === "student" && (!year || !rollNo || !branch)) {
    throw createApiError(400, "Student registration requires year, roll number, and branch.");
  }

  if ((role === "faculty" || role === "hod") && !department) {
    throw createApiError(400, "Faculty and HOD registration require department.");
  }
}

function buildUserPayload(user) {
  return {
    token: createToken(user.id),
    user: user.toSafeObject(),
  };
}

export async function register(req, res, next) {
  try {
    validateRegistration(req.body);

    const { name, email, password, role, year, rollNo, branch, department } = req.body;
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      throw createApiError(409, "An account with this email already exists.");
    }

    const user = await User.create({
      name,
      email,
      password,
      role,
      year: role === "student" ? year : null,
      rollNo: role === "student" ? rollNo : null,
      branch: role === "student" ? branch : null,
      department: role !== "student" ? department : branch,
    });

    res.status(201).json(buildUserPayload(user));
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      throw createApiError(400, "Email and password are required.");
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user || !(await user.comparePassword(password))) {
      throw createApiError(401, "Invalid email or password.");
    }

    res.json(buildUserPayload(user));
  } catch (error) {
    next(error);
  }
}

export async function getCurrentUser(req, res, next) {
  try {
    res.json({ user: req.user.toSafeObject() });
  } catch (error) {
    next(error);
  }
}
