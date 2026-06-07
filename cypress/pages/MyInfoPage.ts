import { BasePage } from './BasePage';

export class MyInfoPage extends BasePage {
  visit(): void {
    cy.visit('/web/index.php/pim/viewMyDetails');
    this.waitForSpinnerToDisappear();
  }

  // ── Attachment form ──────────────────────────────────────────────────────────

  clickAddAttachment(): void {
    this.getAttachmentsSection().contains('button', 'Add').click();
  }

  selectFile(fixturePath: string): void {
    // After clicking Add, OrangeHRM re-renders the section header, so the section
    // anchor is temporarily absent. The file input is unique on the page while the
    // upload form is open, so no further scoping is needed.
    cy.get('input[type="file"]').selectFile(fixturePath, { force: true });
  }

  enterDescription(description: string): void {
    // Target any textarea — class names vary across OrangeHRM builds.
    // The attachment form is the only context on this page that renders a textarea.
    cy.get('textarea').last().type(description);
  }

  saveAttachment(): void {
    // 'Cancel' only appears in the inline attachment form (not in Personal Details),
    // so its parent is the form-actions row that also contains the Save button.
    cy.contains('button', 'Cancel')
      .parent()
      .contains('button', 'Save')
      .click();
    this.waitForSpinnerToDisappear();
  }

  addAttachment(fixturePath: string, description: string): void {
    this.clickAddAttachment();
    this.selectFile(fixturePath);
    this.enterDescription(description);
    this.saveAttachment();
  }

  // ── Row interactions ─────────────────────────────────────────────────────────

  // Sets up the intercept before triggering the click so no request is missed.
  // Call verifyDownloadSucceeded() immediately after to assert the response.
  downloadAttachment(filename: string): void {
    cy.intercept('GET', /\/(download|attachment)/i).as('fileDownload');
    this.getAttachmentRow(filename)
      .find('.oxd-table-cell-actions .oxd-icon-button')
      .eq(0)
      .click();
  }

  verifyDownloadSucceeded(): void {
    cy.wait('@fileDownload').its('response.statusCode').should('eq', 200);
  }

  deleteAttachment(filename: string): void {
    this.getAttachmentRow(filename)
      .find('.oxd-table-cell-actions .oxd-icon-button')
      .eq(1)
      .click();
  }

  confirmDeleteDialog(): void {
    cy.contains('button', 'Yes, Delete').click();
    this.waitForSpinnerToDisappear();
  }

  // ── Assertions ───────────────────────────────────────────────────────────────

  verifyAttachmentListed(filename: string, description: string): void {
    this.getAttachmentRow(filename)
      .should('be.visible')
      .and('contain.text', description);
  }

  verifyAttachmentNotListed(filename: string): void {
    cy.contains('.oxd-table-row', filename).should('not.exist');
  }

  // ── Private helpers ──────────────────────────────────────────────────────────

  private getAttachmentsSection(): Cypress.Chainable<JQuery<HTMLElement>> {
    return cy.contains('.orangehrm-main-title', 'Attachments')
      .closest('.orangehrm-card-container');
  }

  private getAttachmentRow(filename: string): Cypress.Chainable<JQuery<HTMLElement>> {
    return this.getAttachmentsSection().contains('.oxd-table-row', filename);
  }
}
