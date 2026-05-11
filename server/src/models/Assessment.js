import { pool } from "../config/db.js";

// Map a joined DB row to the shape the rest of the app expects
function rowToAssessment(row) {
  if (!row) return null;

  return {
    id: row.id,
    _id: row.id, // backward compat alias
    student: {
      id: row.student_id,
      _id: row.student_id,
      name: row.student_name,
      year: row.student_year,
      rollNo: row.student_roll_no,
      branch: row.student_branch,
      toSafeObject() {
        return {
          id: row.student_id,
          name: row.student_name,
          year: row.student_year,
          rollNo: row.student_roll_no,
          branch: row.student_branch,
        };
      },
    },
    faculty: {
      id: row.faculty_id,
      _id: row.faculty_id,
      name: row.faculty_name,
      email: row.faculty_email,
      department: row.faculty_department,
    },
    year: row.year,
    scores: {
      academics: Number(row.academics),
      leadership: Number(row.leadership),
      criticalThinking: Number(row.critical_thinking),
      teamwork: Number(row.teamwork),
      problemSolving: Number(row.problem_solving),
      technicalSkills: Number(row.technical_skills),
      communicationSkills: Number(row.communication_skills),
    },
    average: Number(row.average),
    summary: row.summary || [],
    strength: row.strength || null,
    focus: row.focus || null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

const JOIN_QUERY = `
  SELECT
    a.*,
    s.name  AS student_name,
    s.year  AS student_year,
    s.roll_no AS student_roll_no,
    s.branch AS student_branch,
    f.name  AS faculty_name,
    f.email AS faculty_email,
    f.department AS faculty_department
  FROM assessments a
  JOIN users s ON s.id = a.student_id
  JOIN users f ON f.id = a.faculty_id
`;

export const Assessment = {
  // Upsert: insert or update the assessment for a (student, faculty) pair
  async findOneAndUpdate(filter, data) {
    const {
      student: studentId,
      faculty: facultyId,
      year,
      scores,
      average,
      summary,
      strength,
      focus,
    } = data;

    const { rows } = await pool.query(
      `INSERT INTO assessments
         (student_id, faculty_id, year,
          academics, leadership, critical_thinking, teamwork,
          problem_solving, technical_skills, communication_skills,
          average, summary, strength, focus, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14, NOW())
       ON CONFLICT (student_id, faculty_id)
       DO UPDATE SET
         year = EXCLUDED.year,
         academics = EXCLUDED.academics,
         leadership = EXCLUDED.leadership,
         critical_thinking = EXCLUDED.critical_thinking,
         teamwork = EXCLUDED.teamwork,
         problem_solving = EXCLUDED.problem_solving,
         technical_skills = EXCLUDED.technical_skills,
         communication_skills = EXCLUDED.communication_skills,
         average = EXCLUDED.average,
         summary = EXCLUDED.summary,
         strength = EXCLUDED.strength,
         focus = EXCLUDED.focus,
         updated_at = NOW()
       RETURNING id`,
      [
        studentId,
        facultyId,
        year,
        scores.academics,
        scores.leadership,
        scores.criticalThinking,
        scores.teamwork,
        scores.problemSolving,
        scores.technicalSkills,
        scores.communicationSkills,
        average,
        JSON.stringify(summary),
        JSON.stringify(strength),
        JSON.stringify(focus),
      ]
    );

    const { rows: fullRows } = await pool.query(
      `${JOIN_QUERY} WHERE a.id = $1`,
      [rows[0].id]
    );
    return rowToAssessment(fullRows[0]);
  },

  // Find assessments; optionally filter by student_id
  async find(filter = {}) {
    if (filter.student) {
      const { rows } = await pool.query(
        `${JOIN_QUERY} WHERE a.student_id = $1 ORDER BY a.updated_at DESC`,
        [filter.student]
      );
      return rows.map(rowToAssessment);
    }

    const { rows } = await pool.query(
      `${JOIN_QUERY} ORDER BY a.updated_at DESC`
    );
    return rows.map(rowToAssessment);
  },

  // Create a single assessment (used by seed service)
  async create({ student, faculty, year, scores, average, summary, strength, focus }) {
    const { rows } = await pool.query(
      `INSERT INTO assessments
         (student_id, faculty_id, year,
          academics, leadership, critical_thinking, teamwork,
          problem_solving, technical_skills, communication_skills,
          average, summary, strength, focus)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
       RETURNING id`,
      [
        student,
        faculty,
        year,
        scores.academics,
        scores.leadership,
        scores.criticalThinking,
        scores.teamwork,
        scores.problemSolving,
        scores.technicalSkills,
        scores.communicationSkills,
        average,
        JSON.stringify(summary),
        JSON.stringify(strength),
        JSON.stringify(focus),
      ]
    );

    const { rows: fullRows } = await pool.query(
      `${JOIN_QUERY} WHERE a.id = $1`,
      [rows[0].id]
    );
    return rowToAssessment(fullRows[0]);
  },

  // Delete assessments for a given user (student or faculty)
  async deleteMany(filter) {
    if (filter.$or) {
      const ids = filter.$or.map((clause) => Object.values(clause)[0]);
      await pool.query(
        `DELETE FROM assessments WHERE student_id = ANY($1::uuid[]) OR faculty_id = ANY($1::uuid[])`,
        [ids]
      );
    }
  },

  async countDocuments() {
    const { rows } = await pool.query("SELECT COUNT(*) AS count FROM assessments");
    return Number(rows[0].count);
  },
};
