import { MyInfoPage } from '../pages/MyInfoPage';

/**
 * My Info Attachments CRUD test suite.
 *
 * Each test is fully independent: it uploads its own attachment when needed
 * and the afterEach hook cleans up any leftover attachment by filename.
 * Tests can run in any order or in isolation.
 */
describe('My Info – Attachments', () => {
  const myInfoPage = new MyInfoPage();

  const ATTACHMENT_FILE = 'cypress/fixtures/test-attachment.txt';
  const ATTACHMENT_FILENAME = 'test-attachment.txt';
  const ATTACHMENT_DESCRIPTION = 'Automated test attachment';

  // Deletes every row matching ATTACHMENT_FILENAME, one at a time, refreshing
  // between each deletion so the DOM reflects the updated list.  Called in both
  // beforeEach and afterEach so accumulated attachments from prior failed runs
  // never cause a test to see more rows than expected.
  function deleteAllTestAttachments(): void {
    cy.get('body').then(($body) => {
      if ($body.find(`.oxd-table-row:contains("${ATTACHMENT_FILENAME}")`).length > 0) {
        cy.contains('.oxd-table-row', ATTACHMENT_FILENAME)
          .find('.oxd-table-cell-actions .oxd-icon-button')
          .eq(1)
          .click();
        cy.contains('button', 'Yes, Delete').click();
        // Wait for the row itself to leave the DOM rather than relying on a
        // spinner that may never appear.  This is the definitive signal that
        // the deletion was reflected in the page before we recurse.
        cy.contains('.oxd-table-row', ATTACHMENT_FILENAME).should('not.exist');
        deleteAllTestAttachments();
      }
    });
  }

  beforeEach(() => {
    cy.login(Cypress.env('adminUsername'), Cypress.env('adminPassword'));
    myInfoPage.visit();
    deleteAllTestAttachments();
  });

  afterEach(() => {
    myInfoPage.visit();
    deleteAllTestAttachments();
  });

  function addAttachment(): void {
    myInfoPage.addAttachment(ATTACHMENT_FILE, ATTACHMENT_DESCRIPTION);
  }

  // ── 1. Upload ────────────────────────────────────────────────────────────────

  it('should upload an attachment with a description', () => {
    myInfoPage.clickAddAttachment();
    myInfoPage.selectFile(ATTACHMENT_FILE);
    myInfoPage.enterDescription(ATTACHMENT_DESCRIPTION);
    myInfoPage.saveAttachment();

    myInfoPage.verifyAttachmentListed(ATTACHMENT_FILENAME, ATTACHMENT_DESCRIPTION);
  });

  // ── 2. Verify ────────────────────────────────────────────────────────────────

  it('should display the uploaded attachment with correct filename and description', () => {
    addAttachment();

    myInfoPage.verifyAttachmentListed(ATTACHMENT_FILENAME, ATTACHMENT_DESCRIPTION);
  });

  // ── 3. Download ──────────────────────────────────────────────────────────────

  it('should download the uploaded attachment successfully', () => {
    addAttachment();

    myInfoPage.downloadAttachment(ATTACHMENT_FILENAME);
    myInfoPage.verifyDownloadSucceeded();
  });

  // ── 4. Delete ────────────────────────────────────────────────────────────────

  it('should delete the attachment and confirm its removal', () => {
    addAttachment();
    myInfoPage.deleteAttachment(ATTACHMENT_FILENAME);
    myInfoPage.confirmDeleteDialog();
    // Reload the page to verify the deletion was persisted server-side,
    // not just removed from the in-flight DOM state.
    myInfoPage.visit();
    myInfoPage.verifyAttachmentNotListed(ATTACHMENT_FILENAME);
  });
});
