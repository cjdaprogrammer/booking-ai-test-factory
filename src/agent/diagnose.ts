
import fs from "node:fs";
import { z } from "zod";
import { proposeRepair } from "../healing/proposal";
import type { LocatorEvidence } from "../healing/diagnose";

const EvidenceSchema = z.object({
  locatorId: z.string(),
  expectedAccessibleName: z.string(),
  url: z.string(),
  title: z.string(),

  buttons: z.array(
    z.object({
      role: z.string(),
      name: z.string(),
      type: z.string().optional(),
      formId: z.string().nullable().optional(),
      disabled: z.boolean().optional(),
      tagName: z.string().optional()
    })
  ),

  nearbyDom: z.string(),
  screenshotPath: z.string(),
  traceNote: z.string()
});

async function main() {
  const file =
    process.argv[2] || "reports/healing/evidence.json";

  const raw = JSON.parse(
    fs.readFileSync(file, "utf8")
  );

  const evidence = EvidenceSchema.parse(raw) as LocatorEvidence;

  const proposal = await proposeRepair(evidence);

  console.log(JSON.stringify(proposal, null, 2));
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});
