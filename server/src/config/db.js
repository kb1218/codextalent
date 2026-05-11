import pg from "pg";
import { env } from "./env.js";

const { Pool } = pg;

export const pool = new Pool({
  connectionString: env.databaseUrl,
  ssl: {
    rejectUnauthorized: false, // required for Supabase / cloud PostgreSQL
  },
  max: 3, // keep pool small for serverless (Netlify Functions)
  idleTimeoutMillis: 10000,
  connectionTimeoutMillis: 10000,
});

export async function connectDatabase() {
  const client = await pool.connect();
  client.release();
  console.log("PostgreSQL (Supabase) connected successfully.");
}
