export abstract class BasePage {
  /**
   * Waits for the OrangeHRM loading spinner to disappear.
   * Safe to call even when no spinner is present – the assertion resolves
   * immediately if the element does not exist in the DOM.
   */
  protected waitForSpinnerToDisappear(): void {
    cy.get('.oxd-loading-spinner').should('not.exist');
  }
}
