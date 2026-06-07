/// <reference types="cypress" />

// `export {}` turns this file into an ES module, which is required for
// `declare global` augmentations to be recognised by TypeScript.
export {};

declare global {
  namespace Cypress {
    interface Chainable {
      /**
       * Logs in via the OrangeHRM login form and caches the session so
       * subsequent calls within a run reuse the cookie state.
       */
      login(username: string, password: string): void;

      /**
       * Navigates to User Management, searches for the given username, and
       * deletes the record if it exists.  Safe to call even when the user was
       * never created (e.g. a test that failed before the create step).
       */
      cleanupTestUser(username: string): void;
    }
  }
}

Cypress.Commands.add('login', (username: string, password: string) => {
  cy.session(
    [username, password],
    () => {
      cy.visit('/web/index.php/auth/login');
      cy.get('input[name="username"]').type(username);
      cy.get('input[name="password"]').type(password);
      cy.get('button[type="submit"]').click();
      cy.url().should('include', '/dashboard');
    },
    {
      // cy.request() validates the session without navigating the browser,
      // which avoids triggering OrangeHRM's SPA page-transition errors.
      // A 302 means the session has expired and setup needs to re-run.
      validate: () => {
        cy.request({
          url: '/web/index.php/dashboard/index',
          failOnStatusCode: false,
          followRedirect: false,
        }).its('status').should('eq', 200);
      },
    }
  );
});

Cypress.Commands.add('cleanupTestUser', (username: string) => {
  cy.visit('/web/index.php/admin/viewSystemUsers');
  cy.get('.oxd-loading-spinner').should('not.exist');

  cy.get('.oxd-table-filter input.oxd-input').first().clear().type(username);
  cy.contains('button', 'Search').click();
  cy.get('.oxd-loading-spinner').should('not.exist');

  cy.get('body').then(($body) => {
    if ($body.find(`.oxd-table-row:contains("${username}")`).length > 0) {
      cy.contains('.oxd-table-row', username)
        .find('.oxd-table-cell-actions .oxd-icon-button')
        .eq(0)
        .click();
      cy.contains('button', 'Yes, Delete').click();
      cy.get('.oxd-loading-spinner').should('not.exist');
    }
  });
});
