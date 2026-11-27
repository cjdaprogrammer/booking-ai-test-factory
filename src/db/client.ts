import { Pool } from "pg";
export const db = new Pool({
  connectionString: process.env.DATABASE_URL || "postgres://booking:booking@localhost:5432/bookingdb",
  max: 5,
  idleTimeoutMillis: 10_000
});