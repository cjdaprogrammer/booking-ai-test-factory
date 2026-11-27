
import fs from "node:fs";
import type { Page } from "@playwright/test";

export type ButtonEvidence = {
  role: string;
  name: string;
  type: string;
  formId: string | null;
  disabled: boolean;
  tagName: string;
};

export type LocatorEvidence = {
  locatorId: string;
  expectedAccessibleName: string;
  url: string;
  title: string;
  buttons: ButtonEvidence[];
  nearbyDom: string;
  screenshotPath: string;
  traceNote: string;
};

function safeFilename(value: string): string {
  return value.replace(/[^a-zA-Z0-9_-]/g, "_") || "locator";
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export async function diagnoseLocator(
  page: Page,
  locatorId: string,
  expectedName: string
): Promise<LocatorEvidence> {
  const warnings: string[] = [];

  const screenshotPath =
    `reports/failures/${safeFilename(locatorId)}-evidence.png`;

  let buttons: ButtonEvidence[] = [];
  let nearbyDom = "";
  let title = "";
  let url = "";

  // Capture page URL.
  try {
    url = page.url();
  } catch (error) {
    warnings.push(`URL capture failed: ${errorMessage(error)}`);
  }

  // Capture page title.
  try {
    title = await page.title();
  } catch (error) {
    warnings.push(`Title capture failed: ${errorMessage(error)}`);
  }

  // Capture button metadata.
  try {
    buttons = await page.locator(
      'button, [role="button"], input[type="submit"], input[type="button"], input[type="reset"]'
    ).evaluateAll(nodes =>
      nodes.map(node => {
        const element = node as HTMLElement;

        const name =
          element.getAttribute("aria-label")?.trim() ||
          element.innerText?.trim() ||
          (element instanceof HTMLInputElement
            ? element.value.trim()
            : element.textContent?.trim()) ||
          "";

        const nativeButton =
          element instanceof HTMLButtonElement ||
          element instanceof HTMLInputElement;

        const type = nativeButton
          ? element.getAttribute("type") ||
            (element instanceof HTMLButtonElement ? "submit" : "text")
          : "custom";

        const formId =
          element.closest("form")?.id || null;

        const disabled =
          nativeButton
            ? element.disabled
            : element.getAttribute("aria-disabled") === "true";

        return {
          role: "button",
          name,
          type,
          formId,
          disabled,
          tagName: element.tagName.toLowerCase()
        };
      })
    );
  } catch (error) {
    warnings.push(`Button capture failed: ${errorMessage(error)}`);
  }

  // Capture nearby DOM without assuming a form exists.
  try {
    const form = page.locator("form").first();

    if (await form.count()) {
      nearbyDom = await form.evaluate(element => {
        const clone = element.cloneNode(true) as HTMLElement;

        clone.querySelectorAll("input, textarea").forEach(field => {
          field.removeAttribute("value");

          if (field instanceof HTMLInputElement) {
            field.value = "";
          }

          if (field instanceof HTMLTextAreaElement) {
            field.value = "";
            field.textContent = "";
          }
        });

        clone.querySelectorAll("select").forEach(field => {
          (field as HTMLSelectElement).selectedIndex = -1;
        });

        return clone.outerHTML;
      });
    } else {
      const main = page.locator("main").first();

      if (await main.count()) {
        nearbyDom = await main.innerHTML();
      } else {
        nearbyDom = await page.locator("body").innerHTML();
      }
    }

    nearbyDom = nearbyDom.slice(0, 5000);
  } catch (error) {
    warnings.push(`DOM capture failed: ${errorMessage(error)}`);
  }

  // Capture screenshot.
  try {
    fs.mkdirSync("reports/failures", { recursive: true });

    await page.screenshot({
      path: screenshotPath,
      fullPage: true
    });
  } catch (error) {
    warnings.push(`Screenshot capture failed: ${errorMessage(error)}`);
  }

  const traceNote = [
    "Playwright tracing is enabled by the test hooks.",
    "Inspect the trace archive for action history, DOM snapshots and network activity.",
    ...warnings
  ].join(" ");

  return {
    locatorId,
    expectedAccessibleName: expectedName,
    url,
    title,
    buttons,
    nearbyDom,
    screenshotPath,
    traceNote
  };
}
