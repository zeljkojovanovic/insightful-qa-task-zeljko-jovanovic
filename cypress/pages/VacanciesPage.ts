import { BasePage } from './BasePage';

export class VacanciesPage extends BasePage {
  visit(): void {
    cy.visit('/web/index.php/recruitment/viewJobVacancy');
    this.waitForSpinnerToDisappear();
  }

  // ── Filter interactions ──────────────────────────────────────────────────────

  selectStatus(status: string): void {
    cy.contains('.oxd-label', 'Status')
      .closest('.oxd-input-group')
      .find('.oxd-select-text')
      .click();
    cy.get('.oxd-select-dropdown [role="option"]').contains(status).click();
  }

  clickSearch(): void {
    cy.contains('button', 'Search').click();
    this.waitForSpinnerToDisappear();
  }

  clickReset(): void {
    cy.contains('button', 'Reset').click();
    this.waitForSpinnerToDisappear();
  }

  // ── Assertions ───────────────────────────────────────────────────────────────

  verifyResultsNotEmpty(): void {
    cy.contains('No Records Found').should('not.exist');
  }

  verifyNoResults(): void {
    cy.contains('No Records Found').should('be.visible');
  }

  verifyVacancyVisible(name: string): void {
    cy.contains('.oxd-table-row', name).should('be.visible');
  }

  verifyVacancyNotVisible(name: string): void {
    cy.contains('.oxd-table-row', name).should('not.exist');
  }

  verifyAllRowsContainText(text: string): void {
    cy.get('.oxd-table-body .oxd-table-row').each(($row) => {
      cy.wrap($row).should('contain.text', text);
    });
  }

  verifyNoRowContainsText(text: string): void {
    cy.get('.oxd-table-body .oxd-table-row').should('not.contain.text', text);
  }

  verifyStatusFilterIsReset(): void {
    cy.contains('.oxd-label', 'Status')
      .closest('.oxd-input-group')
      .find('.oxd-select-text')
      .should('not.contain.text', 'Active')
      .and('not.contain.text', 'Closed');
  }
}
