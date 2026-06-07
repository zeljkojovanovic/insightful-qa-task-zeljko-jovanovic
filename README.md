# OrangeHRM E2E Test Automation

Cypress-based end-to-end test suite for the [OrangeHRM Demo Site](https://opensource-demo.orangehrmlive.com/), built with TypeScript and the **Page Object Model** pattern.

---

## Prerequisites

| Tool | Version |
|------|---------|
| Node.js | 18 or later |
| npm | 9 or later |

---

## Installation

```bash
# 1. Clone the repository
git clone <repo-url>
cd insightful-qa-task-zeljko-jovanovic

# 2. Install dependencies
npm install

# 3. Set up environment credentials
cp cypress.env.json.example cypress.env.json
```

`cypress.env.json` is git-ignored.  
The defaults already work against the public demo – no changes required:

```json
{
  "adminUsername": "Admin",
  "adminPassword": "admin123"
}
```

---

## Running Tests

| Command | Description |
|---------|-------------|
| `npm run cy:open` | Open Cypress Test Runner (interactive) |
| `npm run cy:run` | Run all specs headlessly |
| `npm run cy:run:login` | Run only the Login spec |
| `npm run cy:run:users` | Run only the User Management spec |

---

## Project Structure

```
insightful-qa-task-zeljko-jovanovic/
├── cypress/
│   ├── e2e/
│   │   ├── login.cy.ts              # Login test scenarios
│   │   └── userManagement.cy.ts    # CRUD user management tests
│   ├── pages/                       # Page Object Model classes
│   │   ├── BasePage.ts             # Shared helpers (spinner wait, etc.)
│   │   ├── LoginPage.ts            # Login page interactions & assertions
│   │   ├── UserManagementPage.ts   # System Users list page
│   │   └── AddEditUserPage.ts      # Add / Edit user form
│   ├── support/
│   │   ├── commands.ts             # Custom Cypress command: cy.login()
│   │   └── e2e.ts                  # Support file entry point
│   └── utils/
│       └── dataHelper.ts           # Random username generator, shared constants
├── cypress.config.ts               # Cypress configuration & env defaults
├── cypress.env.json.example        # Credentials template (safe to commit)
├── package.json
├── tsconfig.json
└── README.md
```

---

## Test Scenarios

### Login (`login.cy.ts`)

| # | Scenario | Expected result |
|---|----------|-----------------|
| 1 | Valid credentials | Redirected to Dashboard |
| 2 | Wrong username **and** password | "Invalid credentials" alert |
| 3 | Correct username, wrong password | "Invalid credentials" alert |
| 4 | Empty form submission | Required-field validation errors shown |
| 5 | Failed login | URL stays on `/auth/login` |

### User Management (`userManagement.cy.ts`)

Sequential CRUD workflow sharing one randomly generated username:

| # | Step | Assertion |
|---|------|-----------|
| 1 | **Add** a new user (ESS role, Enabled) | Redirected back to user list |
| 2 | **Verify** the user appears in the list | Username, role, and status all match |
| 3 | **Edit** status → Disabled | Updated row reflects the new status |
| 4 | **Delete** the user | Username no longer appears after re-search |

---

## Architecture Decisions

### Page Object Model
Each application page is represented by a class.  Tests interact exclusively through page object methods, decoupling test logic from CSS selectors.  When the UI changes, only the relevant page class needs updating.

### Label-based selectors
`AddEditUserPage` locates form fields by their visible `<label>` text (e.g. `cy.contains('.oxd-label', 'Username')`), not by fragile DOM position or dynamic `id` attributes.  This makes the suite resilient to layout refactors.

### `cy.session()` for authentication
`cy.login()` (in `commands.ts`) wraps the login flow with `cy.session()`.  Cypress serialises and restores the session cookies between tests, so only the first test in a run incurs a real login round-trip.  A `validate` callback re-checks the session before each test; if invalid, it re-authenticates automatically.

### Sequential CRUD tests
The four user-management tests are intentionally sequential and share a username generated in `before()`.  This reflects the real-world dependency between steps (you cannot edit a user that was never created).  A failure in "Add" will cascade – this is expected and transparent rather than hidden by per-test setup/teardown.

### Environment variable management
Credentials live in `cypress.env.json` (local, git-ignored).  The `cypress.config.ts` declares safe defaults so the suite runs out-of-the-box against the public demo without any manual configuration.

---

## Notes

- The **Employee Name** autocomplete on the Add User form searches for `"Linda"` and selects the first result.  The OrangeHRM demo dataset is expected to contain at least one employee matching that term (e.g. *Linda Anderson*).  If the demo data changes, update `EMPLOYEE_SEARCH_TERM` in `cypress/utils/dataHelper.ts`.
- The demo site is shared and publicly writable.  Leftover test data from interrupted runs does not affect subsequent runs because each run generates a new timestamp-based username.
