# Visual testing

The Cucumber `@visual` scenario uses Playwright's `toHaveScreenshot` assertion.
The first run creates a baseline; review and commit the baseline intentionally.
Run `npm run test:visual` after the application is running.

Visual changes are reported as visual assertion failures, separately from functional and database assertions. Do not automatically update baselines in CI.