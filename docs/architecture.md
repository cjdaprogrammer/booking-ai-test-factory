\# Booking AI Test Factory — System Architecture



\## Overview



Booking AI Test Factory is an AI-assisted QA automation framework that combines browser automation, behavior-driven development, database validation, visual regression testing, AI-assisted diagnostics, and test management integration.



\## System Architecture



```mermaid

flowchart TD

&#x20;   A\[QA Engineer] --> B\[Booking AI Test Factory]



&#x20;   B --> C\[Playwright]

&#x20;   B --> D\[Cucumber.js / Gherkin]

&#x20;   B --> E\[AI Agent]



&#x20;   D --> F\[Page Object Model]

&#x20;   C --> F



&#x20;   F --> G\[Booking Application]



&#x20;   G --> H\[PostgreSQL]



&#x20;   E --> I\[Ollama / Llama 3.2]

&#x20;   E --> J\[Test Planning]

&#x20;   E --> K\[Failure Diagnostics]

&#x20;   E --> L\[Locator Repair Proposals]



&#x20;   C --> M\[Visual Regression]

&#x20;   C --> N\[Test Execution Results]



&#x20;   H --> N

&#x20;   M --> N



&#x20;   N --> O\[Allure Reports]

&#x20;   N --> P\[Zephyr Cloud Integration]



&#x20;   Q\[GitHub Actions] --> R\[CI Validation]

&#x20;   R --> C

&#x20;   R --> D

```



\## Main Components



| Component | Responsibility |

|---|---|

| Playwright | Browser automation |

| Cucumber.js | BDD scenario execution |

| Gherkin | Human-readable test specifications |

| Page Object Model | Reusable page interaction logic |

| PostgreSQL | Persistent test data and database validation |

| Ollama | Local AI model integration |

| AI Test Planner | AI-assisted test planning |

| Diagnostics | AI-assisted failure analysis |

| Locator Repair | Human-reviewed locator repair proposals |

| Visual Regression | Screenshot comparison |

| Allure | Test reporting |

| Zephyr Cloud | Test execution management |

| GitHub Actions | Automated CI validation |



\## Execution Flow



1\. QA engineers define scenarios using Gherkin.

2\. Cucumber executes the scenarios.

3\. Playwright interacts with the booking application through page objects.

4\. PostgreSQL supports database-backed validation.

5\. Visual regression checks compare screenshots.

6\. AI-assisted components support test planning and failure diagnostics.

7\. Test execution results are collected.

8\. Allure generates reports.

9\. The Zephyr integration can publish results when explicitly executed.

10\. GitHub Actions validates the project through CI.



\## AI Safety and Human Oversight



AI-generated test ideas, diagnostics, and locator repair proposals are intended to assist QA engineers. Locator changes remain subject to human review rather than being applied automatically.



\## CI/CD Boundary



GitHub Actions performs automated project validation. Zephyr Cloud publishing is a separate, explicitly triggered integration and is not automatically executed by the CI workflow.

