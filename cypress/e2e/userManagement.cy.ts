import { UserManagementPage } from '../pages/UserManagementPage';
import { AddEditUserPage } from '../pages/AddEditUserPage';
import { generateUsername, TEST_PASSWORD, EMPLOYEE_SEARCH_TERM } from '../utils/dataHelper';

/**
 * User Management CRUD test suite.
 *
 * Each test is fully independent: it generates its own username, creates the
 * user when needed, and cleans up in afterEach.  Tests can run in any order
 * or in isolation without depending on a prior test's side-effects.
 */
describe('User Management – CRUD Operations', () => {
  const userManagementPage = new UserManagementPage();
  const addEditUserPage = new AddEditUserPage();

  const INITIAL_ROLE = 'ESS';
  const INITIAL_STATUS = 'Enabled';
  const UPDATED_STATUS = 'Disabled';

  let testUsername: string;

  beforeEach(() => {
    testUsername = generateUsername();
    cy.login(Cypress.env('adminUsername'), Cypress.env('adminPassword'));
    userManagementPage.visit();
  });

  afterEach(() => {
    userManagementPage.visit();
    userManagementPage.searchByUsername(testUsername);

    cy.get('body').then(($body) => {
      if ($body.find(`.oxd-table-row:contains("${testUsername}")`).length > 0) {
        userManagementPage.clickDeleteForUser(testUsername);
        userManagementPage.confirmDeleteDialog();
      }
    });
  });

  function createUser(): void {
    userManagementPage.clickAddButton();
    addEditUserPage.waitForFormLoad();
    addEditUserPage.fillNewUserForm({
      role: INITIAL_ROLE,
      employeeSearchTerm: EMPLOYEE_SEARCH_TERM,
      status: INITIAL_STATUS,
      username: testUsername,
      password: TEST_PASSWORD,
    });
    addEditUserPage.clickSave();
    addEditUserPage.verifyRedirectedToUserList();
  }

  // ── 1. Add ───────────────────────────────────────────────────────────────────

  it('should add a new user with a unique username', () => {
    userManagementPage.clickAddButton();
    addEditUserPage.waitForFormLoad();

    addEditUserPage.fillNewUserForm({
      role: INITIAL_ROLE,
      employeeSearchTerm: EMPLOYEE_SEARCH_TERM,
      status: INITIAL_STATUS,
      username: testUsername,
      password: TEST_PASSWORD,
    });

    addEditUserPage.clickSave();
    addEditUserPage.verifyRedirectedToUserList();
  });

  // ── 2. Read / Verify ─────────────────────────────────────────────────────────

  it('should display the newly created user in the list with correct details', () => {
    createUser();

    userManagementPage.searchByUsername(testUsername);
    userManagementPage.verifyUserInTable(testUsername);
    userManagementPage.verifyUserDetails(testUsername, INITIAL_ROLE, EMPLOYEE_SEARCH_TERM, INITIAL_STATUS);
  });

  // ── 3. Edit ──────────────────────────────────────────────────────────────────

  it('should edit the user status from Enabled to Disabled', () => {
    createUser();

    userManagementPage.searchByUsername(testUsername);
    userManagementPage.clickEditForUser(testUsername);

    addEditUserPage.waitForFormLoad();
    addEditUserPage.selectStatus(UPDATED_STATUS);
    addEditUserPage.clickSave();
    addEditUserPage.verifyRedirectedToUserList();

    userManagementPage.searchByUsername(testUsername);
    userManagementPage.verifyUserDetails(testUsername, INITIAL_ROLE, EMPLOYEE_SEARCH_TERM, UPDATED_STATUS);
  });

  // ── 4. Delete ────────────────────────────────────────────────────────────────

  it('should delete the user and confirm it no longer appears in the list', () => {
    createUser();

    userManagementPage.searchByUsername(testUsername);
    userManagementPage.clickDeleteForUser(testUsername);
    userManagementPage.confirmDeleteDialog();

    userManagementPage.searchByUsername(testUsername);
    userManagementPage.verifyUserNotInTable(testUsername);
  });
});
