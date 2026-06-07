import { BasePage } from './BasePage';

export class UserManagementPage extends BasePage {
  visit(): void {
    cy.visit('/web/index.php/admin/viewSystemUsers');
    this.waitForSpinnerToDisappear();
  }

  clickAddButton(): void {
    cy.contains('button', 'Add').click();
  }

  /**
   * Types the username into the search filter and clicks Search.
   * The filter form's first oxd-input is the Username field.
   */
  searchByUsername(username: string): void {
    cy.get('.oxd-table-filter input.oxd-input').first().clear().type(username);
    cy.contains('button', 'Search').click();
    this.waitForSpinnerToDisappear();
  }

  resetSearch(): void {
    cy.contains('button', 'Reset').click();
    this.waitForSpinnerToDisappear();
  }

  // ── Row interactions ─────────────────────────────────────────────────────────

  clickEditForUser(username: string): void {
    // In this OrangeHRM version the action column order is: Delete (eq 0), Edit (eq 1)
    this.getRow(username)
      .find('.oxd-table-cell-actions .oxd-icon-button')
      .eq(1)
      .click();
  }

  clickDeleteForUser(username: string): void {
    this.getRow(username)
      .find('.oxd-table-cell-actions .oxd-icon-button')
      .eq(0)
      .click();
  }

  confirmDeleteDialog(): void {
    cy.contains('button', 'Yes, Delete').click();
    this.waitForSpinnerToDisappear();
  }

  // ── Assertions ───────────────────────────────────────────────────────────────

  verifyUserInTable(username: string): void {
    this.getRow(username).should('be.visible');
  }

  /**
   * Verifies the User Role (column index 2) and Status (column index 4)
   * for a given username row.
   */
  verifyUserDetails(username: string, role: string, status: string): void {
    this.getRow(username).within(() => {
      cy.get('.oxd-table-cell').eq(2).should('contain.text', role);
      cy.get('.oxd-table-cell').eq(4).should('contain.text', status);
    });
  }

  verifyUserNotInTable(username: string): void {
    cy.contains('.oxd-table-row', username).should('not.exist');
  }

  // ── Private helpers ───────────────────────────────────────────────────────────

  private getRow(username: string): Cypress.Chainable<JQuery<HTMLElement>> {
    return cy.contains('.oxd-table-row', username);
  }
}
