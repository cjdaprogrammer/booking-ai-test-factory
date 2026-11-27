import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./visual",
  snapshotDir: "./visual/snapshots",
  use: { baseURL: process.env.BASE_URL || "http://localhost:3000", trace: "retain-on-failure", screenshot: "only-on-failure" },
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"], ["html", { outputFolder: "reports/playwright-html", open: "never" }]]
});