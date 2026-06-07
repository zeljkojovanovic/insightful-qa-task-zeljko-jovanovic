/**
 * Generates a unique username by combining a fixed prefix with a millisecond
 * timestamp and a short random suffix.  The result is always between 5 and 40
 * characters, satisfying OrangeHRM's username length constraint.
 */
export function generateUsername(): string {
  const timestamp = Date.now();
  const suffix = Math.random().toString(36).substring(2, 5);
  return `tuser_${timestamp}_${suffix}`;
}

/** Password that satisfies OrangeHRM's complexity rules (upper, digit, special, ≥8 chars). */
export const TEST_PASSWORD = 'Admin@1234';

/** Partial employee name used to trigger the autocomplete on the Add User form. */
export const EMPLOYEE_SEARCH_TERM = 'Orange Test';
