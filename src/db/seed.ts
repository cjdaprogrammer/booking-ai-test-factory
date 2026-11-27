import { db } from "./client";
async function main() {
  await db.query(
    `INSERT INTO customers(full_name,email) VALUES($1,$2)
     ON CONFLICT(email) DO UPDATE SET full_name=EXCLUDED.full_name`,
    ["Demo QA Traveller", "seed@example.com"]
  );
  console.log("Seed customer is ready.");
  await db.end();
}
main().catch(async e => { console.error(e); await db.end(); process.exit(1); });