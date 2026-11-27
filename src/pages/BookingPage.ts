
import { Page, expect } from "@playwright/test";

export class BookingPage {
  constructor(private readonly page: Page) {}

  async open() {
    await this.page.goto(
      process.env.BASE_URL || "http://localhost:3000"
    );
  }

  async submit(data: {
    destination: string;
    email: string;
  }) {
    await this.page.getByLabel("Email address").fill(data.email);

    await this.page
      .getByLabel("Destination")
      .selectOption(data.destination);

    // This is intentionally the expected original locator.
    // A changed button label should trigger the diagnostic handler.
    await this.page
      .getByRole("button", { name: "Confirm booking" })
      .click({ timeout: 5_000 });

    await expect(
      this.page.locator("#result")
    ).toHaveAttribute("data-status", "success");
  }
}
