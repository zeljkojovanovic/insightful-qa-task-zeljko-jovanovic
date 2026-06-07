import { BasePage } from './BasePage';

export class DashboardPage extends BasePage {
  visit(): void {
    cy.visit('/web/index.php/dashboard/index');
    this.waitForSpinnerToDisappear();
  }

  // ── Assertions ───────────────────────────────────────────────────────────────

  verifyOnDashboard(): void {
    cy.url().should('include', '/dashboard');
  }

  /** Asserts the widget card containing the given title is visible on the page. */
  verifyWidgetVisible(title: string): void {
    this.getWidget(title).should('be.visible');
  }

  /**
   * Asserts that no element anywhere on the page contains the given title text.
   * Used to confirm non-HR or invalid widget types are absent.
   */
  verifyWidgetNotPresent(title: string): void {
    cy.contains(title).should('not.exist');
  }

  /**
   * Asserts that a chart element (canvas or SVG) is visible inside the widget.
   * OrangeHRM uses Chart.js (canvas); the SVG fallback covers other renderers.
   */
  verifyChartRendered(widgetTitle: string): void {
    this.getWidget(widgetTitle)
      .find('canvas, svg')
      .should('be.visible');
  }

  /** Asserts that a specific text label appears inside the widget (e.g. a legend entry). */
  verifyWidgetContainsLabel(widgetTitle: string, label: string): void {
    this.getWidget(widgetTitle).should('contain.text', label);
  }

  /** Asserts that a specific text label does NOT appear inside the widget. */
  verifyWidgetNotContainsLabel(widgetTitle: string, label: string): void {
    this.getWidget(widgetTitle).should('not.contain.text', label);
  }

  /** Asserts the widget is not in an empty/no-data state. */
  verifyWidgetNotEmpty(widgetTitle: string): void {
    this.getWidget(widgetTitle).should('not.contain.text', 'No Records Found');
  }

  // ── Private helpers ──────────────────────────────────────────────────────────

  /**
   * Locates the widget card by its title text and returns the enclosing
   * sheet/card element.  OrangeHRM dashboard widgets sit inside .oxd-sheet
   * containers; .orangehrm-card-container is the fallback for older builds.
   */
  private getWidget(title: string): Cypress.Chainable<JQuery<HTMLElement>> {
    return cy.contains(title)
      .closest('.oxd-sheet, .orangehrm-card-container');
  }
}
