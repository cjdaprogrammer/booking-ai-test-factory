
import fs from "node:fs";
import { proposePlan } from "./planner";

async function main() {
  const goal =
    process.argv.slice(2).join(" ") ||
    "Verify a traveller can book a trip and that the booking is persisted in PostgreSQL.";

  const plan = await proposePlan(goal);

  fs.mkdirSync("reports/agent", { recursive: true });

  fs.writeFileSync(
    "reports/agent/test-plan.json",
    JSON.stringify(plan, null, 2)
  );

  console.log("\nGenerated Test Plan:");
  console.log(JSON.stringify(plan, null, 2));
  console.log("\nSaved: reports/agent/test-plan.json");
}

main().catch(error => {
  console.error("[Planner] Failed to generate test plan:", error);
  process.exit(1);
});
