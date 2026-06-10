import { BasePage } from './BasePage';

export interface NewUserFormData {
  role: string;
  employeeSearchTerm: string;
  status: string;
  username: string;
  password: string;
}

export class AddEditUserPage extends BasePage {
  waitForFormLoad(): void {
    cy.url().should('match', /\/admin\/saveSystemUser/);
    this.waitForSpinnerToDisappear();
  }

  // ── Form field interactions ──────────────────────────────────────────────────

  selectUserRole(role: string): void {
    this.getFieldByLabel('User Role').find('.oxd-select-text').click();
    cy.get('.oxd-select-dropdown [role="option"]').contains(role).click();
  }

  /**
   * Types a partial employee name into the autocomplete field and picks the
   * first suggestion from the dropdown.
   * The dropdown is populated asynchronously, so we wait for it to be visible
   * before clicking – without this wait the click races against the XHR response.
   */
  setEmployeeName(searchTerm: string): void {
    this.getFieldByLabel('Employee Name').find('input').clear().type(searchTerm);
    // The dropdown first shows "Searching..." while the XHR is in-flight.
    // Wait until that loading text is gone (i.e. real results are rendered)
    // before navigating with the keyboard.
    cy.get('.oxd-autocomplete-dropdown')
      .should('be.visible')
      .and('not.contain.text', 'Searching...');
    this.getFieldByLabel('Employee Name').find('input').type('{downArrow}{enter}');
  }

  selectStatus(status: string): void {
    this.getFieldByLabel('Status').find('.oxd-select-text').click();
    cy.get('.oxd-select-dropdown [role="option"]').contains(status).click();
  }

  enterUsername(username: string): void {
    this.getFieldByLabel('Username').find('input.oxd-input').clear().type(username);
  }

  enterPassword(password: string): void {
    this.getFieldByLabel('Password').find('input[type="password"]').clear().type(password);
  }

  enterConfirmPassword(password: string): void {
    this.getFieldByLabel('Confirm Password')
      .find('input[type="password"]')
      .clear()
      .type(password);
  }

  // ── Composite actions ────────────────────────────────────────────────────────

  fillNewUserForm(data: NewUserFormData): void {
    this.selectUserRole(data.role);
    this.setEmployeeName(data.employeeSearchTerm);
    this.selectStatus(data.status);
    this.enterUsername(data.username);
    this.enterPassword(data.password);
    this.enterConfirmPassword(data.password);
  }

  clickSave(): void {
    cy.get('button[type="submit"]').click();
    this.waitForSpinnerToDisappear();
  }

  // ── Assertions ───────────────────────────────────────────────────────────────

  verifyRedirectedToUserList(): void {
    cy.url({ timeout: Cypress.config('pageLoadTimeout') }).should('include', '/viewSystemUsers');
  }

  // ── Private helpers ───────────────────────────────────────────────────────────

  /**
   * Returns the `.oxd-input-group` element whose label contains the given text.
   * This approach is robust to DOM re-ordering – it always finds fields by their
   * visible label rather than positional index.
   */
  private getFieldByLabel(label: string): Cypress.Chainable<JQuery<HTMLElement>> {
    return cy.contains('.oxd-label', label).parents('.oxd-input-group');
  }
}
