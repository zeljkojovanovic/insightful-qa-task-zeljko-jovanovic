# OrangeHRM E2E Test Automation

Cypress-based end-to-end test suite for the [OrangeHRM Demo Site](https://opensource-demo.orangehrmlive.com/), built with **TypeScript** and the **Page Object Model** pattern. Covers authentication, user management, dashboard widgets, job vacancies, and file attachments — with data-driven testing, dynamic data generation, automated cleanup, and HTML test reports.

---

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Setup](#setup)
3. [Running Tests](#running-tests)
4. [Project Structure](#project-structure)
5. [Test Suites](#test-suites)
6. [Architecture & Approach](#architecture--approach)
7. [Assumptions, Limitations & Suggestions](#assumptions-limitations--suggestions)

---

## Prerequisites

| Tool | Version |
|------|---------|
| Node.js | 18 or later |
| npm | 9 or later |
| Git | any recent version |

A modern browser (Chrome, Firefox, or Edge) is only needed for interactive mode (`cy:open`). Headless runs work without one.

---

## Setup

```bash
# 1. Clone the repository
git clone <repo-url>
cd insightful-qa-task-zeljko-jovanovic

# 2. Install dependencies (includes Cypress and Mochawesome reporter)
npm install

# 3. (Optional) Override credentials
cp cypress.env.json.example cypress.env.json
```

`cypress.env.json` is git-ignored. The defaults already target the public demo — no changes are needed unless the demo credentials change.

---

## Running Tests

### Interactive mode

```bash
npm run cy:open
```

Opens the Cypress Test Runner UI. Select a spec to run it with full visual feedback and time-travel debugging.

### Headless mode

| Command | What it runs |
|---------|-------------|
| `npm run cy:run` | All specs (also generates the HTML report) |
| `npm run cy:run:login` | Login spec only |
| `npm run cy:run:users` | User Management (CRUD) spec only |
| `npm run cy:run:dd` | Data-driven User Management spec only |

### Test reports

An HTML report is generated automatically into `cypress/reports/index.html` every time `cypress run` is used.

```bash
# Run all tests and immediately open the report
npm run report:run-and-open

# Open the last generated report without re-running
npm run report:open
```

The report is self-contained (embedded screenshots and charts) and can be shared as a single file.

---

## Project Structure

```
insightful-qa-task-zeljko-jovanovic/
├── cypress/
│   ├── e2e/                                   # Test specifications
│   │   ├── login.cy.ts                        # Authentication scenarios
│   │   ├── dashboard.cy.ts                    # Dashboard widget validation
│   │   ├── userManagement.cy.ts               # User CRUD workflow
│   │   ├── userManagement.datadriven.cy.ts    # Data-driven role/status coverage
│   │   ├── myInfoAttachments.cy.ts            # File attachment CRUD
│   │   └── vacancies.cy.ts                    # Job Vacancies filter & search
│   ├── fixtures/
│   │   ├── users.json                         # User profiles for data-driven tests
│   │   ├── credentials.json                   # Invalid/wrong credentials for login tests
│   │   └── test-attachment.txt                # File used in attachment upload tests
│   ├── pages/                                 # Page Object Model classes
│   │   ├── BasePage.ts                        # Shared utility (spinner wait)
│   │   ├── LoginPage.ts                       # Login page
│   │   ├── DashboardPage.ts                   # Dashboard
│   │   ├── UserManagementPage.ts              # System Users list
│   │   ├── AddEditUserPage.ts                 # Add / Edit user form
│   │   ├── MyInfoPage.ts                      # My Info – Attachments tab
│   │   └── VacanciesPage.ts                   # Job Vacancies filter page
│   ├── support/
│   │   ├── commands.ts                        # Custom commands: cy.login(), cy.cleanupTestUser()
│   │   └── e2e.ts                             # Support entry point; registers Mochawesome
│   └── utils/
│       └── dataHelper.ts                      # Data generators and shared constants
├── cypress.config.ts                          # Cypress config, reporter, env defaults
├── cypress.env.json.example                   # Credentials template (safe to commit)
├── package.json
├── tsconfig.json
└── README.md
```

---

## Test Suites

### Login (`login.cy.ts`) — 5 tests

| # | Scenario | Expected result |
|---|----------|-----------------|
| 1 | Valid credentials | Redirected to Dashboard |
| 2 | Wrong username and password | "Invalid credentials" alert |
| 3 | Correct username, wrong password | "Invalid credentials" alert |
| 4 | Empty form submission | Required-field validation errors |
| 5 | Failed login | URL remains on `/auth/login` |

### Dashboard (`dashboard.cy.ts`) — 3 tests

| # | Scenario | Expected result |
|---|----------|-----------------|
| 1 | Employee Distribution by Sub Unit widget | Chart renders with valid data; no fabricated labels |
| 2 | Employee Distribution by Location widget | Chart renders with valid data; no fabricated labels |
| 3 | Non-HR widget types | CRM/ERP widgets (Sales Revenue, etc.) are absent |

### User Management — CRUD (`userManagement.cy.ts`) — 4 tests

Each test generates a unique username and cleans up after itself via `afterEach`.

| # | Step | Assertion |
|---|------|-----------|
| 1 | Add new user (ESS, Enabled) | Redirected to user list |
| 2 | Verify user in list | Username, role, employee name, and status match |
| 3 | Edit status → Disabled | Row reflects updated status |
| 4 | Delete user | Username no longer found after re-search |

### User Management — Data-Driven (`userManagement.datadriven.cy.ts`) — 3 tests

Driven by `cypress/fixtures/users.json`. Adding a new entry to the JSON file automatically produces a new test.

| Profile | Role | Status |
|---------|------|--------|
| 1 | Admin | Enabled |
| 2 | ESS | Enabled |
| 3 | ESS | Disabled |

Each test creates a user with dynamically generated credentials, verifies the role and status in the list, then deletes the record via `cy.cleanupTestUser()`.

### My Info – Attachments (`myInfoAttachments.cy.ts`) — 4 tests

| # | Scenario | Expected result |
|---|----------|-----------------|
| 1 | Upload attachment with description | File listed with correct name and description |
| 2 | Verify listed attachment | Filename, description, type, and uploader visible in table |
| 3 | Download attachment | XHR intercepted; file download succeeds |
| 4 | Delete attachment | Record removed from table |

Cleanup runs in both `beforeEach` and `afterEach` to handle interrupted runs.

### Job Vacancies (`vacancies.cy.ts`) — 4 tests

| # | Scenario | Expected result |
|---|----------|-----------------|
| 1 | Search with no filters | Pre-seeded vacancies are visible |
| 2 | Filter by Status = Closed | No Records Found message shown |
| 3 | Reset after filtered state | Status filter cleared; all vacancies return |
| 4 | Filter by Status = Active | Only Active vacancies shown; no Closed rows |

---

## Architecture & Approach

### Page Object Model (POM)

Every application page is represented by a TypeScript class that extends `BasePage`. Tests interact exclusively through page-object methods, keeping CSS selectors out of spec files. When the UI changes, only the relevant page class needs updating.

### Label-based selectors

Form fields are located by their visible `<label>` text (e.g. `cy.contains('.oxd-label', 'Username').closest('.oxd-input-group')`), not by fragile DOM position or auto-generated `id` attributes. This makes selectors resilient to layout changes.

### Session caching with `cy.session()`

`cy.login()` wraps the login UI flow in `cy.session()`. Cypress serialises and restores session cookies between tests, so only the first test in a run incurs a real login. A `validate` callback re-checks the session before each test and re-authenticates automatically if expired.

### Dynamic data generation

All test data is generated at runtime in `cypress/utils/dataHelper.ts`:

- `generateUsername(prefix?)` — timestamp + random suffix; always unique
- `generateEmail()` — unique timestamped email
- `generateDescription()` — ISO-timestamped description string
- `generateUserData(role, status)` — full user record factory
- `getTodayFormatted()` — today's date in `YYYY-DD-MM` format, matching OrangeHRM's display format (available but not used in assertions — server/client timezone differences make date assertions unreliable)

No hard-coded usernames means parallel runs and repeated executions never collide.

### Automated cleanup with `cy.cleanupTestUser()`

The custom command in `commands.ts` navigates to User Management, searches for the given username, and deletes the record if found. It is idempotent — calling it when the user was never created (e.g. test failed before form submission) does nothing. Used in `afterEach` blocks to guarantee a clean slate for the next run.

### Data-driven testing

`userManagement.datadriven.cy.ts` reads `cypress/fixtures/users.json` at load time and generates one `describe` block per profile. To add a new role/status combination, add a JSON entry — no code changes required.

### Mochawesome HTML reports

`cypress-mochawesome-reporter` is configured as the global reporter. Every `cypress run` call produces `cypress/reports/index.html` — a self-contained file with pass/fail charts, test durations, and embedded failure screenshots. The `cypress/reports/` directory is git-ignored.

---

## Assumptions, Limitations & Suggestions

### Assumptions

- **Demo data stability** — tests assume the OrangeHRM demo contains at least one active employee matching `"Orange Test"` (used to populate the Employee Name autocomplete) and at least one active job vacancy. The demo is periodically reset by its maintainer, so this is generally reliable.
- **No Closed vacancies** — the Vacancies "no results" test filters by `Status = Closed` and expects zero rows. This holds as long as no one manually closes a vacancy on the shared demo. If the demo state changes, the test will fail.
- **Single admin session** — all tests authenticate as the default Admin user. The suite does not test multi-role concurrent access.

### Limitations

- **Shared demo environment** — the test target (`opensource-demo.orangehrmlive.com`) is publicly accessible and writable by anyone. Another user creating or deleting records during a run can cause flaky results. A dedicated test environment would eliminate this risk.
- **No API-layer setup/teardown** — test data is created and deleted entirely through the UI. Using the OrangeHRM REST API for setup (if credentials permit) would be significantly faster and more reliable.
- **Sequential CRUD dependency** — `userManagement.cy.ts` tests share state across the four steps. If the Add test fails, the remaining three will also fail. The data-driven spec avoids this by being fully self-contained.
- **Vacancies text-input filter unavailable** — the current OrangeHRM demo no longer exposes a free-text "Vacancy Name" input in the filter panel (all filters are dropdowns). The Status dropdown is used as a proxy for the no-results scenario.

### Suggestions for improvement

- **API-based seeding** — replace UI-driven `createUser()` helpers with direct API calls to reduce test duration and remove dependency on form stability.
- **Retry logic for flaky network calls** — the demo site occasionally times out under load. A global `cy.intercept` with retry or a custom wait helper would improve resilience.
- **Visual regression testing** — add [cypress-image-snapshot](https://github.com/jaredpalmer/cypress-image-snapshot) or Percy to catch unintended UI regressions on the Dashboard charts.
- **CI integration** — add a GitHub Actions (or similar) workflow that runs `cypress run` on pull requests and publishes the Mochawesome HTML report as a build artifact.
- **Expand data-driven coverage** — the `users.json` fixture currently covers three profiles. Adding edge cases (max-length username, special characters, duplicate username) would broaden the validation surface without writing new spec code.
- **Dedicated test environment** — run tests against a locally hosted OrangeHRM instance (Docker) to eliminate shared-state flakiness and enable full data control.
