import bcrypt from "bcryptjs";
import { pool } from "../config/db.js";

// Helper: map a raw DB row to a user object with methods
function rowToUser(row) {
  if (!row) return null;

  const user = {
    id: row.id,
    _id: row.id, // backward compat alias
    name: row.name,
    email: row.email,
    password: row.password,
    role: row.role,
    year: row.year,
    rollNo: row.roll_no,
    branch: row.branch,
    department: row.department,
    createdAt: row.created_at,
    updatedAt: row.updated_at,

    async comparePassword(candidatePassword) {
      return bcrypt.compare(candidatePassword, row.password);
    },

    toSafeObject() {
      return {
        id: row.id,
        name: row.name,
        email: row.email,
        role: row.role,
        year: row.year,
        rollNo: row.roll_no,
        branch: row.branch,
        department: row.department,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      };
    },
  };

  return user;
}

export const User = {
  async findById(id) {
    const { rows } = await pool.query("SELECT * FROM users WHERE id = $1", [id]);
    return rowToUser(rows[0]);
  },

  async findOne({ email }) {
    const { rows } = await pool.query(
      "SELECT * FROM users WHERE email = $1 LIMIT 1",
      [email.toLowerCase()]
    );
    return rowToUser(rows[0]);
  },

  async find(filter = {}) {
    const conditions = [];
    const values = [];
    let idx = 1;

    if (filter.role) {
      conditions.push(`role = $${idx++}`);
      values.push(filter.role);
    }
    if (filter.year) {
      conditions.push(`year = $${idx++}`);
      values.push(filter.year);
    }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    const orderBy =
      filter.role === "student" ? "ORDER BY year ASC, name ASC" : "ORDER BY created_at DESC";

    const { rows } = await pool.query(
      `SELECT * FROM users ${where} ${orderBy}`,
      values
    );
    return rows.map(rowToUser);
  },

  async create({ name, email, password, role, year, rollNo, branch, department }) {
    const hashed = await bcrypt.hash(password, 10);
    const { rows } = await pool.query(
      `INSERT INTO users (name, email, password, role, year, roll_no, branch, department)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [
        name,
        email.toLowerCase(),
        hashed,
        role,
        year || null,
        rollNo || null,
        branch || null,
        department || null,
      ]
    );
    return rowToUser(rows[0]);
  },

  async deleteById(id) {
    await pool.query("DELETE FROM users WHERE id = $1", [id]);
  },

  async countDocuments() {
    const { rows } = await pool.query("SELECT COUNT(*) AS count FROM users");
    return Number(rows[0].count);
  },
};
