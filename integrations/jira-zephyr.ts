/**
 * Integration boundary for Jira + Zephyr Scale.
 * Configure credentials in environment variables; never commit tokens.
 * Add project-specific API calls only after confirming your Jira Cloud/Zephyr API version.
 */
export type ExecutionSummary = {
  projectKey: string; cycleKey: string; testCaseKey: string;
  status: "Pass" | "Fail" | "Blocked"; comment: string;
};
export function validateZephyrConfig() {
  const required = ["JIRA_BASE_URL", "JIRA_EMAIL", "JIRA_API_TOKEN", "JIRA_PROJECT_KEY", "ZEPHYR_CYCLE_KEY"];
  const missing = required.filter(key => !process.env[key]);
  if (missing.length) throw new Error(`Missing Zephyr configuration: ${missing.join(", ")}`);
  return { baseUrl: process.env.JIRA_BASE_URL!, projectKey: process.env.JIRA_PROJECT_KEY!, cycleKey: process.env.ZEPHYR_CYCLE_KEY! };
}
export function buildExecutionPayload(summary: ExecutionSummary) {
  return { projectKey: summary.projectKey, testCycleKey: summary.cycleKey, testCaseKey: summary.testCaseKey, statusName: summary.status, comment: summary.comment };
}