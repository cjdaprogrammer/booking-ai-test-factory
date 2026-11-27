# Booking AI Test Factory

[![CI](https://github.com/cjdaprogrammer/booking-ai-test-factory/actions/workflows/ci.yml/badge.svg)](https://github.com/cjdaprogrammer/booking-ai-test-factory/actions/workflows/ci.yml)
![TypeScript](https://img.shields.io/badge/TypeScript-Ready-blue)
![Playwright](https://img.shields.io/badge/Playwright-Automation-2EAD33)
![Cucumber](https://img.shields.io/badge/BDD-Cucumber.js-23D96C)
![PostgreSQL](https://img.shields.io/badge/Database-PostgreSQL-4169E1)
![Docker](https://img.shields.io/badge/Containers-Docker-2496ED)
![Zephyr](https://img.shields.io/badge/Test_Management-Zephyr-0052CC)

**Playwright | TypeScript | Cucumber.js | Gherkin | Page Object Model | PostgreSQL | Ollama | Docker | GitHub Actions | Allure | Zephyr Cloud**

An AI-assisted booking test automation framework combining behavior-driven development, browser automation, database validation, visual regression testing, and human-reviewed locator repair proposals.

## Project Overview

Booking AI Test Factory demonstrates how modern QA automation practices can be combined with AI-assisted test planning and diagnostic capabilities.

The framework automates booking workflows, validates application behavior and database state, performs visual comparisons, generates Allure reports, and supports publishing test execution results to Zephyr Cloud.

AI features are designed to assist QA engineers rather than independently change application code or test behavior.

## Key Features

- **Browser Automation:** Playwright-based end-to-end browser testing.
- **Behavior-Driven Development:** Cucumber.js and Gherkin scenarios.
- **Page Object Model:** Reusable page-level test abstractions.
- **Database Validation:** PostgreSQL schema initialization, seed data, and booking-related checks.
- **AI-Assisted Test Planning:** Ollama integration for generating structured test ideas.
- **AI-Assisted Diagnostics:** Analysis of test failures and diagnostic information.
- **Visual Regression:** Screenshot comparison and visual difference reporting.
- **Human-Reviewed Locator Repair:** Generates locator repair proposals for review instead of automatically modifying test code.
- **Allure Reporting:** HTML reports and test execution evidence.
- **Zephyr Cloud Integration:** Explicit test execution publishing with dry-run support.
- **CI/CD:** GitHub Actions workflow for automated validation.

## Architecture

```text
                 Booking AI Test Factory
                           |
          +----------------+----------------+
          |                |                |
      Playwright        Cucumber.js       AI Support
          |             Gherkin           Ollama
          |                |                |
          +----------------+----------------+
                           |
                     Page Objects
                           |
                    Booking Application
                           |
             +-------------+-------------+
             |             |             |
         PostgreSQL    Visual Tests   Diagnostics
             |             |             |
             +-------------+-------------+
                           |
                    Test Execution
                           |
          +----------------+----------------+
          |                |                |
       Allure          Zephyr Cloud     GitHub Actions
       Reports         Integration        CI/CD
```

## Technology Stack

| Category | Technologies |
|---|---|
| Language | TypeScript |
| Browser Automation | Playwright |
| BDD | Cucumber.js, Gherkin |
| Design Pattern | Page Object Model |
| Database | PostgreSQL |
| AI Integration | Ollama, Llama 3.2 |
| Validation | Zod |
| Containers | Docker, Docker Compose |
| Reporting | Allure |
| Test Management | Jira, Zephyr Cloud |
| CI/CD | GitHub Actions |
| Runtime | Node.js |

## Requirements

- Node.js 22 LTS recommended
- npm
- Docker Desktop
- Git
- Ollama (for local AI-assisted features)
- PostgreSQL (provided through Docker Compose)

## Installation

Clone the repository:

```bash
git clone https://github.com/cjdaprogrammer/booking-ai-test-factory.git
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

## Environment Configuration

Create a local `.env` file using the example configuration:

```bash
copy .env.example .env
```

Configure the required local settings in `.env`.

Do not commit `.env` or publish API tokens, passwords, or other credentials.

The repository includes `.env.example` as a configuration template.

## Database and Docker Setup

Start the application environment:

```bash
docker compose up -d --build
```

Initialize the PostgreSQL schema:

```bash
npm run db:migrate
```

Prepare seed customer data:

```bash
npm run db:seed
```

Expected successful output:

```text
Database schema is ready.
Seed customer is ready.
```

Check running containers:

```bash
docker compose ps
```

## Running the Application

Start the application:

```bash
npm run app
```

The default local application URL is:

```text
http://localhost:3000
```

The health endpoint can be used to check application and database connectivity:

```text
http://localhost:3000/health
```

## Test Execution

Run TypeScript validation:

```bash
npm run typecheck
```

Run all BDD scenarios:

```bash
npm run test:bdd
```

Run smoke tests:

```bash
npm run test:smoke
```

Run visual tests:

```bash
npm run test:visual
```

## AI-Assisted Features

### Test Planning

The framework integrates with Ollama to support AI-assisted test planning.

```bash
npm run agent:plan
```

The feature demonstrates how an AI model can assist with identifying test ideas and structuring testing scenarios.

### Failure Diagnostics

Run AI-assisted test diagnostics:

```bash
npm run agent:diagnose
```

The diagnostic workflow supports analysis of available test failure information.

### Locator Repair Proposals

The framework includes a human-reviewed locator repair workflow.

Instead of silently changing selectors, the system produces proposals that can be inspected and reviewed by a QA engineer before implementation.

This approach keeps automation changes under human control.

## Visual Regression Testing

The project includes screenshot comparison to detect visual differences between expected and actual browser output.

The visual test workflow records comparison results and reports the measured difference.

A successful comparison in the verified local run reported:

```text
Visual comparison passed: 0.00%
```

## Allure Reporting

Generate the Allure HTML report:

```bash
npm run report:allure
```

The generated report is stored locally under:

```text
reports/allure-html/
```

Open the report using an Allure-compatible report viewer.

## Jira and Zephyr Cloud Integration

The project includes a Zephyr Cloud integration for publishing automated test execution results.

Dry-run mode:

```bash
npm run zephyr:dry-run
```

Execute publishing:

```bash
npm run zephyr:upload
```

Publishing requires correctly configured Zephyr credentials and project settings in the local environment.

The uploader supports an explicit execution mode so that publishing is not performed accidentally during ordinary test runs.

## Verified Test Results

The following results were observed during the local project validation:

| Validation | Result |
|---|---|
| Cucumber scenarios | 3 passed |
| Cucumber steps | 14 passed |
| Failed steps | 0 |
| Pending steps | 0 |
| Undefined steps | 0 |
| Visual comparison | 0.00% difference |
| TypeScript validation | Passed |
| Database migration | Passed |
| Database seeding | Passed |
| Zephyr publishing | Verified |
| GitHub Actions | Passed |

### Verified Zephyr Executions

| Test Case | Execution Status |
|---|---|
| BAITF-T8 | Pass |
| BAITF-T7 | Pass |
| BAITF-T11 | Pass |

The three executions were successfully published to Zephyr Cloud and verified in the project test execution interface.

## CI/CD Pipeline

GitHub Actions provides automated project validation.

The workflow includes:

1. Dependency installation.
2. Playwright browser installation.
3. TypeScript type checking.
4. PostgreSQL initialization.
5. Application startup.
6. Automated BDD execution.
7. Test report and artifact generation.

The GitHub Actions workflow completed successfully during project validation.

**Important:** The CI workflow does not automatically publish test results to Zephyr Cloud. Zephyr publishing is an explicit operation using the local uploader and configured credentials.

## Project Structure

```text
booking-ai-test-factory/
|
+-- .github/
|   +-- workflows/
|       +-- ci.yml
|
+-- app/
|   +-- server.ts
|
+-- features/
|   +-- BDD feature files
|
+-- integrations/
|   +-- zephyr-upload.ts
|
+-- src/
|   +-- agent/
|   +-- db/
|   +-- diagnostics/
|   +-- healing/
|   +-- support/
|   +-- visual/
|
+-- tests/
|   +-- step definitions and test support
|
+-- docs/
|
+-- reports/
|   +-- .gitkeep
|
+-- .env.example
+-- .gitignore
+-- .dockerignore
+-- docker-compose.yml
+-- package.json
+-- playwright.config.ts
+-- tsconfig.json
+-- README.md
```

Generated test reports, Allure results, and diagnostic evidence are stored locally and excluded from Git tracking.

## Engineering and Quality Principles

This project demonstrates:

- Maintainable test automation architecture.
- Reusable page objects and BDD step definitions.
- Separation of test logic and application interactions.
- Database-backed test validation.
- AI-assisted testing with human oversight.
- Visual regression validation.
- Explicit external test management integration.
- Secure handling of local environment credentials.
- Automated CI validation.

## Future Improvements

- Expand booking workflow and negative test coverage.
- Add API contract testing.
- Improve AI-generated test case evaluation.
- Extend visual regression coverage.
- Add more database integrity checks.
- Expand CI execution across browser configurations.

## Resume Project Description

**Booking AI Test Factory — AI-Assisted QA Automation Framework**

Designed and implemented an AI-assisted end-to-end testing framework using Playwright, TypeScript, Cucumber.js, PostgreSQL, Ollama, Docker, and GitHub Actions. Implemented BDD automation, database validation, visual regression testing, Allure reporting, human-reviewed locator repair proposals, and Zephyr Cloud test execution publishing.

## Repository

GitHub: https://github.com/cjdaprogrammer/booking-ai-test-factory