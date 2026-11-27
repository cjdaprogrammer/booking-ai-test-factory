# Booking AI Test Factory

**AI-Assisted QA Automation Framework**

**Playwright · TypeScript · Cucumber.js · Gherkin · PostgreSQL · Ollama · Zod · Docker · GitHub Actions · Allure · Zephyr Cloud**

An AI-assisted booking test automation framework that combines BDD automation, database validation, API testing, visual regression, AI-assisted test planning, and human-reviewed locator repair proposals. It also integrates automated test execution reporting with Zephyr Cloud.

## Project Overview

Booking AI Test Factory demonstrates how AI-assisted workflows can improve QA automation while maintaining deterministic validation and human oversight.

The framework includes:

- AI-assisted test planning using Ollama and Llama 3.2.
- Browser automation using Playwright and TypeScript.
- BDD scenarios using Cucumber.js and Gherkin.
- Page Object Model architecture.
- PostgreSQL database validation.
- API negative testing.
- Visual regression testing.
- Evidence-based locator diagnosis and repair proposals.
- Allure reporting.
- Docker-based application and database environments.
- GitHub Actions CI.
- Live Zephyr Cloud test execution reporting.

## Technology Stack

| Category | Technologies |
|---|---|
| Programming | TypeScript, JavaScript |
| Browser Automation | Playwright |
| BDD | Cucumber.js, Gherkin |
| Architecture | Page Object Model |
| AI | Ollama, Llama 3.2 |
| Validation | Zod |
| Database | PostgreSQL |
| API Testing | Playwright APIRequest |
| Visual Testing | Pixelmatch, PNGJS |
| Reporting | Allure, Cucumber JSON |
| Test Management | Jira, Zephyr Cloud REST API |
| Containers | Docker, Docker Compose |
| CI/CD | GitHub Actions |
| Runtime | Node.js |

## Key Features

### 1. AI-Assisted Test Planning

- Accepts booking-related testing goals.
- Generates structured test plans and suggested scenarios.
- Validates generated output using Zod.
- Supports deterministic fallback behavior.
- Separates generated test plans from actual test execution.

### 2. BDD Test Automation

- Implements Gherkin feature files using Cucumber.js.
- Uses Playwright for browser automation.
- Applies Page Object Model architecture.
- Supports positive and negative testing scenarios.
- Generates Cucumber JSON execution reports.

### 3. API and Database Testing

- Tests booking API validation.
- Verifies invalid passenger-count rejection.
- Checks PostgreSQL booking persistence.
- Validates customer-booking relationships and database constraints.

### 4. Visual Regression Testing

- Captures application screenshots.
- Compares screenshots against visual baselines.
- Calculates image differences using Pixelmatch.
- Reports visual comparison results.

### 5. Human-Reviewed Locator Repair

The locator repair workflow collects browser evidence when an expected locator cannot be found.

Evidence includes:

- Expected accessible name.
- Observed button names and metadata.
- Relevant DOM information.
- Page URL and title.
- Failure screenshots and trace context.

Workflow:

1. Collect browser evidence.
2. Filter locator candidates using deterministic rules.
3. Reject incompatible or unsafe candidates.
4. Use an optional local LLM to evaluate eligible candidates.
5. Validate the suggested locator against eligible candidates.
6. Generate a repair proposal.
7. Require human approval before changing source code.

**Safety boundary:** The framework generates advisory locator proposals. It does not automatically modify application or test source code.

### 6. Allure Reporting

- Cucumber execution reporting.
- Test scenario results.
- Execution durations.
- Failure evidence.
- Allure HTML report generation.

### 7. Live Zephyr Cloud Integration

The framework integrates with the Zephyr Cloud REST API to publish automated test execution results.

Features:

- Bearer-token authentication.
- Existing project and test-cycle verification.
- Cucumber `@TestCaseKey` tag extraction.
- Automated status mapping.
- Execution-time reporting.
- Execution comments.
- Dry-run mode before live publishing.
- Explicit live-upload command.

The integration uses existing Zephyr test cases and test cycles. It does not automatically create duplicate test cases or test cycles.

#### Verified Zephyr Configuration

| Configuration | Value |
|---|---|
| Project | `BAITF` |
| Test cycle | `BAITF-R1` |
| Test case 1 | `BAITF-T8` |
| Test case 2 | `BAITF-T7` |
| Test case 3 | `BAITF-T11` |

#### Verified Live Execution Results

| Test Case | Automated Scenario | Status | Execution ID |
|---|---|---|---:|
| BAITF-T8 | Booking creation and PostgreSQL persistence | Pass | 4406203268 |
| BAITF-T7 | Invalid passenger-count API validation | Pass | 4406203279 |
| BAITF-T11 | Booking page visual baseline | Pass | 4406203296 |

**Verified result: 3 out of 3 automated executions successfully uploaded to Zephyr and checked in the Zephyr UI.**

## Architecture

```text
              Booking Testing Goal
                       |
                       v
               AI-Assisted Planner
                 /           \
            Ollama       Rule-Based
                 \           /
                       |
                       v
               Structured Test Plan
                       |
                 Human Review
                       |
                       v
              Cucumber.js + Gherkin
                       |
                       v
                 Step Definitions
                       |
                       v
                  Page Objects
                       |
                       v
                   Playwright
                       |
          +------------+------------+
          |            |            |
          v            v            v
        Web UI     PostgreSQL    API Tests
          |            |            |
          +------------+------------+
                       |
                       v
               Visual Regression
                       |
                       v
               Test Evidence
                       |
          +------------+------------+
          |                         |
          v                         v
      Allure Reports          Locator Diagnosis
                                    |
                                    v
                           Deterministic Filtering
                                    |
                                    v
                            Local LLM Evaluation
                                    |
                                    v
                           Repair Proposal JSON
                                    |
                                    v
                              Human Review

              Cucumber JSON Results
                       |
                       v
                 Zephyr Uploader
                       |
                       v
                Dry-Run Validation
                       |
                       v
                 Zephyr Cloud API
                       |
                       v
                Test Execution Records
```

## Requirements

- Node.js 22 or later.
- npm.
- Docker Desktop with Docker Compose.
- Git.
- Optional: Ollama with Llama 3.2.

## Installation

Clone the repository:

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd booking-ai-test-factory
```

Install dependencies:

```bash
npm install
```

Install Playwright Chromium:

```bash
npx playwright install chromium
```

Create your environment file:

```cmd
copy .env.example .env
```

Configure the required environment variables locally.

## Environment Configuration

Example `.env.example`:

```ini
PORT=3000
BASE_URL=http://localhost:3000
DATABASE_URL=postgres://booking:booking@localhost:5432/bookingdb

BOOKING_SUBMIT_LABEL=Confirm booking

OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama3.2

ZEPHYR_BASE_URL=https://api.zephyrscale.smartbear.com/v2
ZEPHYR_API_TOKEN=
ZEPHYR_PROJECT_KEY=BAITF
ZEPHYR_CYCLE_KEY=BAITF-R1
```

Never commit your actual `.env` file or API token.

## Running with Docker

Build and start the application and database:

```bash
docker compose up --build -d
```

Check application health:

```bash
curl http://localhost:3000/health
```

Expected response:

```json
{
  "status": "ok",
  "database": "connected"
}
```

Application URL:

`http://localhost:3000`

Stop containers:

```bash
docker compose down
```

To preserve PostgreSQL data, do not use the `-v` option.

## Test Execution Commands

| Command | Purpose |
|---|---|
| `npm run typecheck` | TypeScript validation |
| `npm run test:bdd` | Full Cucumber suite |
| `npm run test:smoke` | Smoke scenarios |
| `npm run test:visual` | Visual regression scenarios |
| `npm run report:allure` | Generate Allure HTML report |

### Zephyr Integration Commands

Dry-run:

```bash
npm run zephyr:dry-run
```

This verifies the existing Zephyr cycle, mapped test cases, and execution payloads without creating execution records.

Live upload:

```bash
npm run zephyr:upload
```

This submits automated execution records to the configured Zephyr test cycle.

**Important:** Live uploads create new execution records. Review the dry-run output before using the live upload command. Avoid rerunning a completed upload unless you intentionally want additional execution records.

## AI Test Planning

Install and start Ollama:

```bash
ollama pull llama3.2
ollama serve
```

Run the test planner:

```bash
npm run agent:plan -- "As a traveller, book a trip to Tokyo and verify the saved record"
```

AI planning is optional. The deterministic fallback provides a non-LLM alternative.

## Locator Repair Demonstration

The booking application's submit-button label can be changed to simulate locator drift.

```cmd
set BOOKING_SUBMIT_LABEL=Reserve my trip
npm run app
```

Run the relevant booking test.

When the expected locator cannot be found, the diagnostic workflow can collect evidence and generate a repair proposal.

```bash
npm run agent:diagnose -- reports/healing/evidence.json
```

The proposal is saved to:

```text
reports/healing/locator-proposal.json
```

The reviewer must inspect the proposed locator and verify its behavior before changing the Page Object.

## Verified Test Results

Latest recorded local verification:

| Validation | Result |
|---|---|
| TypeScript typecheck | Passed |
| Cucumber scenarios | 3 passed |
| Cucumber steps | 14 passed |
| Failed Cucumber scenarios | 0 |
| Pending/undefined steps | 0 |
| Visual comparison | 0.00% difference |
| Cucumber exit code | 0 |
| Allure report generation | Successful |
| Zephyr API authentication | Verified |
| Zephyr cycle and test-case access | Verified |
| Zephyr live execution uploads | 3 successful |
| Zephyr UI verification | Successful |

These results describe the recorded local test run and the verified Zephyr upload. They do not imply that every possible test scenario has been implemented.

## CI/CD

The GitHub Actions workflow performs:

- Dependency installation.
- Playwright browser installation.
- TypeScript validation.
- PostgreSQL initialization.
- Application startup.
- BDD test execution.
- Test report artifact upload.

The current CI workflow does not automatically upload test executions to Zephyr. Zephyr publishing is performed through the explicit local uploader command.

## Project Structure

```text
booking-ai-test-factory/
|
+-- app/
|   `-- Booking demo application
|
+-- db/
|   +-- PostgreSQL schema
|   +-- migrations
|   `-- seed data
|
+-- features/
|   +-- Gherkin feature files
|   +-- support/
|   `-- step-definitions/
|
+-- src/
|   +-- agent/
|   +-- healing/
|   +-- pages/
|   `-- db/
|
+-- integrations/
|   +-- jira-zephyr.ts
|   `-- zephyr-upload.ts
|
+-- visual/
|   `-- Visual test snapshots
|
+-- reports/
|   +-- allure-results/
|   +-- allure-html/
|   +-- healing/
|   `-- failures/
|
+-- .github/
|   `-- workflows/
|
+-- Dockerfile
+-- docker-compose.yml
+-- package.json
+-- tsconfig.json
+-- cucumber.js
+-- .env.example
`-- README.md
```

## Implementation Boundaries

- AI-generated test plans require review before execution.
- Locator repair is advisory and does not automatically modify source code.
- Deterministic locator filtering cannot prove business-level equivalence.
- Visual baselines require review when application behavior or environment changes.
- Zephyr live publishing is explicitly triggered by the user.
- The booking application is a demonstration system, not a production travel platform.

## Future Improvements

- Expand BDD scenarios and edge-case coverage.
- Add dedicated unit tests for locator-repair validation.
- Add automated API and database test coverage.
- Improve locator action-intent classification.
- Add CI artifact retention and historical test trends.
- Consider an explicitly approved Zephyr publishing workflow in CI.
- Expand booking workflows and test data coverage.

## Resume-Ready Project Entry

**Booking AI Test Factory — AI-Assisted QA Automation Framework**

*Playwright | TypeScript | Cucumber.js | PostgreSQL | Ollama | Docker | Allure | Zephyr Cloud*

- Developed a BDD automation framework using Playwright, TypeScript, Cucumber.js, and Page Object Model to validate booking workflows.
- Implemented PostgreSQL persistence checks, API negative testing, and visual regression validation.
- Built an AI-assisted locator diagnosis workflow using browser evidence, deterministic candidate filtering, and human-reviewed repair proposals.
- Integrated Allure reporting, Docker-based environments, and GitHub Actions CI.
- Integrated Zephyr Cloud REST API to publish automated test executions, successfully uploading and verifying three test results in an existing test cycle.

---

**Project Status:** Implemented and locally verified, with successful live Zephyr Cloud execution reporting.

