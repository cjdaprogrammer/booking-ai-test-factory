
import "dotenv/config";

import { readFileSync } from "node:fs";
import { resolve } from "node:path";

type CucumberStep = {
  name?: string;
  result?: {
    status?: string;
    duration?: number;
  };
};

type CucumberScenario = {
  name?: string;
  tags?: Array<{ name: string }>;
  steps?: CucumberStep[];
};

type CucumberFeature = {
  elements?: CucumberScenario[];
  children?: CucumberScenario[];
};

type ExecutionPayload = {
  projectKey: string;
  testCaseKey: string;
  testCycleKey: string;
  statusName: "Pass" | "Fail" | "Blocked";
  automated: true;
  executionTime: number;
  comment: string;
};

const baseUrl = process.env.ZEPHYR_BASE_URL?.replace(/\/+$/, "");
const token = process.env.ZEPHYR_API_TOKEN;
const projectKey = process.env.ZEPHYR_PROJECT_KEY;
const cycleKey = process.env.ZEPHYR_CYCLE_KEY;

const execute = process.argv.includes("--execute");

function validateConfig(): void {
  const missing = [
    ["ZEPHYR_BASE_URL", baseUrl],
    ["ZEPHYR_API_TOKEN", token],
    ["ZEPHYR_PROJECT_KEY", projectKey],
    ["ZEPHYR_CYCLE_KEY", cycleKey]
  ]
    .filter(([, value]) => !value)
    .map(([name]) => name);

  if (missing.length) {
    throw new Error(`Missing environment variables: ${missing.join(", ")}`);
  }
}

async function apiRequest(
  endpoint: string,
  options: RequestInit = {}
): Promise<any> {
  const response = await fetch(`${baseUrl}${endpoint}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers
    }
  });

  const text = await response.text();

  let data: any;
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = text;
  }

  if (!response.ok) {
    const message =
      typeof data === "string"
        ? data.slice(0, 500)
        : JSON.stringify(data).slice(0, 500);

    throw new Error(
      `Zephyr API returned HTTP ${response.status}: ${message}`
    );
  }

  return data;
}

function getScenarioStatus(
  steps: CucumberStep[]
): "Pass" | "Fail" | "Blocked" {
  const statuses = steps.map(step => step.result?.status);

  if (statuses.length === 0) {
    throw new Error("Scenario has no recorded steps.");
  }

  if (statuses.includes("failed")) {
    return "Fail";
  }

  if (statuses.every(status => status === "passed")) {
    return "Pass";
  }

  return "Blocked";
}

function getExecutionTime(steps: CucumberStep[]): number {
  // Cucumber JSON durations are in nanoseconds.
  const totalNanoseconds = steps.reduce(
    (total, step) => total + (step.result?.duration ?? 0),
    0
  );

  return Math.round(totalNanoseconds / 1_000_000);
}

function extractExecutions(): ExecutionPayload[] {
  const reportPath = resolve(
    process.cwd(),
    "reports",
    "cucumber-report.json"
  );

  const report = JSON.parse(
    readFileSync(reportPath, "utf8")
  ) as CucumberFeature[];

  const executions: ExecutionPayload[] = [];

  for (const feature of report) {
    const scenarios = feature.elements ?? feature.children ?? [];

    for (const scenario of scenarios) {
      const mappingTags = (scenario.tags ?? [])
        .map(tag => tag.name)
        .filter(tag => tag.startsWith("@TestCaseKey="));

      // Ignore scenarios without an explicit Zephyr mapping.
      if (mappingTags.length === 0) {
        continue;
      }

      if (mappingTags.length !== 1) {
        throw new Error(
          `Scenario "${scenario.name}" must have exactly one TestCaseKey tag.`
        );
      }

      const testCaseKey = mappingTags[0].replace(
        "@TestCaseKey=",
        ""
      );

      if (!testCaseKey.startsWith(`${projectKey}-T`)) {
        throw new Error(
          `Test case ${testCaseKey} does not belong to project ${projectKey}.`
        );
      }

      const steps = scenario.steps ?? [];

      executions.push({
        projectKey: projectKey!,
        testCaseKey,
        testCycleKey: cycleKey!,
        statusName: getScenarioStatus(steps),
        automated: true,
        executionTime: getExecutionTime(steps),
        comment:
          `Automated execution from Booking AI Test Factory. ` +
          `Scenario: ${scenario.name ?? "Unnamed scenario"}.`
      });
    }
  }

  if (executions.length === 0) {
    throw new Error(
      "No mapped scenarios found in reports/cucumber-report.json."
    );
  }

  const keys = executions.map(item => item.testCaseKey);

  if (new Set(keys).size !== keys.length) {
    throw new Error(
      "Duplicate test-case mappings found. Each test case must appear only once."
    );
  }

  return executions;
}

async function main(): Promise<void> {
  validateConfig();

  console.log("Booking AI Test Factory - Zephyr Integration");
  console.log(`Project: ${projectKey}`);
  console.log(`Cycle: ${cycleKey}`);
  console.log(`Mode: ${execute ? "LIVE UPLOAD" : "DRY RUN"}`);

  const executions = extractExecutions();

  console.log(`\nFound ${executions.length} mapped scenarios.`);

  // Preflight: verify the existing cycle and all test cases.
  const cycle = await apiRequest(
    `/testcycles/${encodeURIComponent(cycleKey!)}`
  );

  console.log(`Verified cycle: ${cycle.key ?? cycleKey}`);

  for (const item of executions) {
    const testCase = await apiRequest(
      `/testcases/${encodeURIComponent(item.testCaseKey)}`
    );

    console.log(
      `Verified ${testCase.key ?? item.testCaseKey}: ${testCase.name ?? "Accessible"}`
    );
  }

  console.log("\nExecution payloads:");

  for (const item of executions) {
    console.log(JSON.stringify(item, null, 2));
  }

  if (!execute) {
    console.log(
      "\nDRY RUN COMPLETE. No Zephyr executions were created."
    );
    console.log(
      "Review the payloads before requesting a live upload."
    );
    return;
  }

  console.log(
    "\nSubmitting executions. Each submission creates a new execution record."
  );

  for (const item of executions) {
    const result = await apiRequest("/testexecutions", {
      method: "POST",
      body: JSON.stringify(item)
    });

    console.log(
      `Created execution for ${item.testCaseKey}:`,
      JSON.stringify({
        id: result.id,
        key: result.key,
        status: item.statusName
      })
    );
  }

  console.log("\nZephyr upload completed.");
}

main().catch(error => {
  console.error("\nZephyr integration failed:", error.message);
  process.exitCode = 1;
});
