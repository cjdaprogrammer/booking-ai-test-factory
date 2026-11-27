import fs from "node:fs";
import { db } from "./client";
async function main() {
  const sql = fs.readFileSync("db/init.sql", "utf8");
  await db.query(sql);
  console.log("Database schema is ready.");
  await db.end();
}
main().catch(async e => { console.error(e); await db.end(); process.exit(1); });