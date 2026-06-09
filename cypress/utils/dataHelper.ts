/** Shape of a fully-generated user record, compatible with AddEditUserPage.fillNewUserForm(). */
export interface UserData {
  role: 'Admin' | 'ESS';
  status: 'Enabled' | 'Disabled';
  username: string;
  password: string;
  employeeSearchTerm: string;
}

/**
 * Generates a unique username by combining a prefix with a millisecond
 * timestamp and a short random suffix.  Always ≤ 40 characters, satisfying
 * OrangeHRM's username length constraint.
 */
export function generateUsername(prefix = 'tuser'): string {
  const timestamp = Date.now();
  const suffix = Math.random().toString(36).substring(2, 5);
  return `${prefix}_${timestamp}_${suffix}`;
}

/** Generates a unique e-mail address suitable for test contact fields. */
export function generateEmail(): string {
  const suffix = Math.random().toString(36).substring(2, 7);
  return `test_${Date.now()}_${suffix}@example.com`;
}

/** Generates a unique attachment/note description for each test run. */
export function generateDescription(): string {
  return `Test attachment – ${new Date().toISOString()}`;
}

/**
 * Factory that produces a complete, ready-to-use user data object.
 * Every call generates a new unique username, so parallel test runs
 * never collide on the same record.
 */
export function generateUserData(
  role: 'Admin' | 'ESS',
  status: 'Enabled' | 'Disabled',
): UserData {
  return {
    role,
    status,
    username: generateUsername(),
    password: TEST_PASSWORD,
    employeeSearchTerm: EMPLOYEE_SEARCH_TERM,
  };
}

/** Returns today's date in YYYY-DD-MM format, matching OrangeHRM's display format. */
export function getTodayFormatted(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${day}-${month}`;
}

/** Password that satisfies OrangeHRM's complexity rules (upper, digit, special, ≥8 chars). */
export const TEST_PASSWORD = 'Admin@1234';

/** Partial employee name used to trigger the autocomplete on the Add User form. */
export const EMPLOYEE_SEARCH_TERM = 'Orange Test';
