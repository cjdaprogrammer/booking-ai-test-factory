
import { Given, When, Then } from "@cucumber/cucumber";
import { expect, request } from "@playwright/test";
import { promises as fs } from "node:fs";
import path from "node:path";
import pixelmatch from "pixelmatch";
import { PNG } from "pngjs";

import { BookingWorld } from "../support/world";
import { BookingPage } from "../../src/pages/BookingPage";
import { db } from "../../src/db/client";
import { diagnoseLocator } from "../../src/healing/diagnose";
import { proposeRepair } from "../../src/healing/proposal";

let bookingPage: BookingPage;

Given("I open the Northstar booking page", async function (
  this: BookingWorld
) {
  bookingPage = new BookingPage(this.page!);
  await bookingPage.open();
});

When(
  'I submit a booking for {string} with email {string}',
  async function (
    this: BookingWorld,
    destination: string,
    email: string
  ) {
    try {
      await bookingPage.submit({ destination, email });
    } catch (error) {
      try {
        // 1. Capture browser evidence.
        const evidence = await diagnoseLocator(
          this.page!,
          "booking-submit",
          "Confirm booking"
        );

        // 2. Save evidence for the standalone diagnostic command.
        const healingDirectory = path.resolve(
          process.cwd(),
          "reports",
          "healing"
        );

        await fs.mkdir(healingDirectory, {
          recursive: true
        });

        const evidencePath = path.join(
          healingDirectory,
          "evidence.json"
        );

        await fs.writeFile(
          evidencePath,
          JSON.stringify(evidence, null, 2),
          "utf8"
        );

        // 3. Attach evidence to the Cucumber report.
        await this.attach(
          JSON.stringify(evidence, null, 2),
          "application/json"
        );

        // 4. Generate a validated repair proposal.
        const proposal = await proposeRepair(evidence);

        // 5. Attach proposal to the Cucumber report.
        await this.attach(
          JSON.stringify(proposal, null, 2),
          "application/json"
        );

        console.log("Locator evidence saved:", evidencePath);
        console.log(
          "Locator proposal saved: reports/healing/locator-proposal.json"
        );
        console.log(
          "Human approval required. No source code was modified."
        );
      } catch (diagnosticError) {
        console.error(
          "Locator diagnostic or proposal generation failed:",
          diagnosticError
        );
      }

      // Preserve the original test failure.
      throw error;
    }
  }
);

Then("I should see a booking confirmation", async function (
  this: BookingWorld
) {
  const result = this.page!.locator("#result");

  await expect(result).toHaveAttribute("data-status", "success");

  this.bookingId = Number(
    await result.getAttribute("data-booking-id")
  );

  expect(this.bookingId).toBeGreaterThan(0);
});

Then("the booking should be persisted in PostgreSQL", async function (
  this: BookingWorld
) {
  const result = await db.query(
    `SELECT b.id,b.destination,b.status,c.email
     FROM bookings b
     JOIN customers c ON c.id=b.customer_id
     WHERE b.id=$1`,
    [this.bookingId]
  );

  expect(result.rowCount).toBe(1);
  expect(result.rows[0].destination).toBe("Tokyo");
  expect(result.rows[0].status).toBe("CONFIRMED");
  expect(result.rows[0].email).toBe("qa.taylor@example.com");
});

When(
  "I submit a booking with {int} passengers through the API",
  async function (
    this: BookingWorld,
    passengers: number
  ) {
    const api = await request.newContext({
      baseURL: process.env.BASE_URL || "http://localhost:3000"
    });

    try {
      const response = await api.post("/api/bookings", {
        data: {
          fullName: "Invalid Passenger",
          email: "invalid@example.com",
          destination: "Tokyo",
          travelDate: "2027-06-15",
          passengers
        }
      });

      this.apiStatus = response.status();
    } finally {
      await api.dispose();
    }
  }
);

Then("the booking API should reject the request", async function (
  this: BookingWorld
) {
  expect(this.apiStatus).toBe(400);
});

/**
 * Cucumber-compatible visual regression.
 *
 * First run:
 *   set UPDATE_VISUAL_BASELINE=true&& npm run test:visual
 *
 * Normal runs compare against the committed baseline.
 */
Then(
  "the booking page should match its visual baseline",
  async function (this: BookingWorld) {
    const page = this.page!;

    const baselinePath = path.resolve(
      process.cwd(),
      "features",
      "visual-baselines",
      "booking-home.png"
    );

    const outputDirectory = path.resolve(
      process.cwd(),
      "reports",
      "visual"
    );

    await fs.mkdir(path.dirname(baselinePath), {
      recursive: true
    });

    await fs.mkdir(outputDirectory, {
      recursive: true
    });

    const actualBuffer = await page.screenshot({
      fullPage: true,
      animations: "disabled"
    });

    // Explicit baseline creation or update.
    if (process.env.UPDATE_VISUAL_BASELINE === "true") {
      await fs.writeFile(baselinePath, actualBuffer);

      await this.attach(actualBuffer, "image/png");

      console.log(`Visual baseline saved: ${baselinePath}`);

      return;
    }

    // Never silently create a missing baseline.
    try {
      await fs.access(baselinePath);
    } catch {
      throw new Error(
        `Visual baseline is missing: ${baselinePath}\n` +
        "Create it explicitly using:\n" +
        "set UPDATE_VISUAL_BASELINE=true&& npm run test:visual"
      );
    }

    const baselineBuffer = await fs.readFile(baselinePath);

    const baseline = PNG.sync.read(baselineBuffer);
    const actual = PNG.sync.read(actualBuffer);

    // Different image dimensions are a visual failure.
    if (
      baseline.width !== actual.width ||
      baseline.height !== actual.height
    ) {
      const actualPath = path.join(
        outputDirectory,
        "booking-home-actual.png"
      );

      await fs.writeFile(actualPath, actualBuffer);
      await this.attach(actualBuffer, "image/png");

      throw new Error(
        "Visual regression failed: screenshot dimensions changed.\n" +
        `Baseline: ${baseline.width}x${baseline.height}\n` +
        `Actual: ${actual.width}x${actual.height}\n` +
        `Actual screenshot: ${actualPath}`
      );
    }

    const diff = new PNG({
      width: baseline.width,
      height: baseline.height
    });

    const differentPixels = pixelmatch(
      baseline.data,
      actual.data,
      diff.data,
      baseline.width,
      baseline.height,
      {
        threshold: 0.1,
        includeAA: false
      }
    );

    const totalPixels = baseline.width * baseline.height;
    const differenceRatio = differentPixels / totalPixels;
    const maximumDifference = 0.03;

    if (differenceRatio > maximumDifference) {
      const actualPath = path.join(
        outputDirectory,
        "booking-home-actual.png"
      );

      const diffPath = path.join(
        outputDirectory,
        "booking-home-diff.png"
      );

      await fs.writeFile(actualPath, actualBuffer);
      await fs.writeFile(diffPath, PNG.sync.write(diff));

      await this.attach(actualBuffer, "image/png");
      await this.attach(PNG.sync.write(diff), "image/png");

      throw new Error(
        "Visual regression detected.\n" +
        `Different pixels: ${differentPixels}\n` +
        `Difference ratio: ${(differenceRatio * 100).toFixed(2)}%\n` +
        "Allowed difference: 3%\n" +
        `Actual screenshot: ${actualPath}\n` +
        `Difference image: ${diffPath}`
      );
    }

    console.log(
      `Visual comparison passed: ${(differenceRatio * 100).toFixed(2)}% difference.`
    );

    await this.attach(actualBuffer, "image/png");
  }
);
