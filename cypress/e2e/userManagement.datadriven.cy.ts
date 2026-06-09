import { UserManagementPage } from '../pages/UserManagementPage';
import { AddEditUserPage } from '../pages/AddEditUserPage';
import {EMPLOYEE_SEARCH_TERM, generateUserData, UserData} from '../utils/dataHelper';
import userProfiles from '../fixtures/users.json';

/**
 * Data-driven User Management suite.
 *
 * Test cases are generated at load time by iterating over cypress/fixtures/users.json.
 * Each fixture entry drives one full create-verify cycle with dynamically generated
 * credentials, so adding a new profile to the JSON file automatically adds a new test.
 *
 * Cleanup is handled by cy.cleanupTestUser() in afterEach — it is safe even if the
 * creation step never ran (e.g. the test failed before the form was submitted).
 */
describe('User Management – Data-Driven Role & Status Coverage', () => {
  const userManagementPage = new UserManagementPage();
  const addEditUserPage = new AddEditUserPage();

  userProfiles.forEach((profile) => {
    describe(profile.description, () => {
      let userData: UserData;

      beforeEach(() => {
        // Fresh unique credentials generated for every test run – no manual rotation needed.
        userData = generateUserData(
          profile.role as 'Admin' | 'ESS',
          profile.status as 'Enabled' | 'Disabled',
        );
        cy.login(Cypress.env('adminUsername'), Cypress.env('adminPassword'));
        userManagementPage.visit();
      });

      afterEach(() => {
        // Idempotent cleanup: navigates to User Management and deletes the record
        // only if it exists, so a failed creation does not break the teardown.
        cy.cleanupTestUser(userData.username);
      });

      it(`should create and verify a ${profile.role} / ${profile.status} user`, () => {
        userManagementPage.clickAddButton();
        addEditUserPage.waitForFormLoad();
        addEditUserPage.fillNewUserForm(userData);
        addEditUserPage.clickSave();
        addEditUserPage.verifyRedirectedToUserList();

        userManagementPage.searchByUsername(userData.username);
        userManagementPage.verifyUserInTable(userData.username);
        userManagementPage.verifyUserDetails(
          userData.username,
          profile.role,
          EMPLOYEE_SEARCH_TERM,
          profile.status,
        );
      });
    });
  });
});
