import { pool } from "./db.js";

export async function runMigrations() {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        role TEXT NOT NULL CHECK (role IN ('student', 'faculty', 'hod')),
        year TEXT CHECK (year IN ('FE', 'SE', 'TE', 'BE')),
        roll_no TEXT,
        branch TEXT,
        department TEXT,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS assessments (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        faculty_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        year TEXT NOT NULL CHECK (year IN ('FE', 'SE', 'TE', 'BE')),
        academics NUMERIC NOT NULL,
        leadership NUMERIC NOT NULL,
        critical_thinking NUMERIC NOT NULL,
        teamwork NUMERIC NOT NULL,
        problem_solving NUMERIC NOT NULL,
        technical_skills NUMERIC NOT NULL,
        communication_skills NUMERIC NOT NULL,
        average NUMERIC NOT NULL,
        summary JSONB DEFAULT '[]',
        strength JSONB,
        focus JSONB,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW(),
        UNIQUE(student_id, faculty_id)
      );
    `);

    console.log("Database tables verified / created.");
  } finally {
    client.release();
  }
}
