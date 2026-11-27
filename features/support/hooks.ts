
import {
  Before,
  After,
  Status,
  setDefaultTimeout
} from "@cucumber/cucumber";

import { chromium } from "@playwright/test";
import { BookingWorld } from "./world";
import fs from "node:fs";
import path from "node:path";

// Give each Cucumber step enough time to finish diagnostics.
setDefaultTimeout(60_000);

Before(async function (this: BookingWorld) {
  this.browser = await chromium.launch({
    headless: process.env.HEADLESS !== "false"
  });

  this.context = await this.browser.newContext({
    viewport: {
      width: 1440,
      height: 900
    }
  });

  // Start tracing before any page actions.
  await this.context.tracing.start({
    screenshots: true,
    snapshots: true,
    sources: true
  });

  this.page = await this.context.newPage();

  // Fail locator actions quickly enough to run diagnostics.
  this.page.setDefaultTimeout(5_000);
});

After(async function (this: BookingWorld, scenario) {
  try {
    if (
      scenario.result?.status === Status.FAILED &&
      this.page &&
      !this.page.isClosed()
    ) {
      const directory = path.resolve(
        process.cwd(),
        "reports",
        "failures"
      );

      fs.mkdirSync(directory, {
        recursive: true
      });

      const safeName = scenario.pickle.name
        .replace(/[^a-z0-9]+/gi, "-")
        .toLowerCase();

      const screenshot = await this.page.screenshot({
        fullPage: true
      });

      await this.attach(screenshot, "image/png");
    }
  } catch (error) {
    console.error("Failure screenshot collection failed:", error);
  }

  try {
    if (this.context) {
      await this.context.tracing.stop({
        path: path.resolve(
          process.cwd(),
          "reports",
          "failures",
          `${scenario.pickle.name
            .replace(/[^a-z0-9]+/gi, "-")
            .toLowerCase()}-trace.zip`
        )
      });
    }
  } catch (error) {
    console.error("Trace collection failed:", error);
  }

  await this.context?.close();
  await this.browser?.close();
});
