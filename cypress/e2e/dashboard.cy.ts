import { DashboardPage } from '../pages/DashboardPage';

/**
 * Dashboard chart widget validation suite.
 *
 * Covers two chart widgets (Employee Distribution by Sub Unit and by Location)
 * with both positive assertions (chart is present and rendered) and negative
 * assertions (invalid labels and irrelevant widget types are absent).
 *
 * No data is created or modified, so no afterEach cleanup is required.
 */
describe('Dashboard – Chart Widget Validation', () => {
  const dashboardPage = new DashboardPage();

  const WIDGET_SUB_UNIT = 'Employee Distribution by Sub Unit';
  const WIDGET_LOCATION = 'Employee Distribution by Location';

  beforeEach(() => {
    cy.login(Cypress.env('adminUsername'), Cypress.env('adminPassword'));
    dashboardPage.visit();
  });

  // ── Widget 1: Employee Distribution by Sub Unit ───────────────────────────

  it('should render the Employee Distribution by Sub Unit chart with valid data', () => {
    // Positive: widget card and chart element are present
    dashboardPage.verifyWidgetVisible(WIDGET_SUB_UNIT);
    dashboardPage.verifyChartRendered(WIDGET_SUB_UNIT);

    // Positive: widget is not in an empty/no-data state
    dashboardPage.verifyWidgetNotEmpty(WIDGET_SUB_UNIT);

    // Negative: a fabricated department name must not appear as a legend label
    dashboardPage.verifyWidgetNotContainsLabel(WIDGET_SUB_UNIT, 'Phantom Department');

    // Negative: location-specific text from the other widget must not bleed into this one
    dashboardPage.verifyWidgetNotContainsLabel(WIDGET_SUB_UNIT, 'Atlantis Office');
  });

  // ── Widget 2: Employee Distribution by Location ───────────────────────────

  it('should render the Employee Distribution by Location chart with valid data', () => {
    // Positive: widget card and chart element are present
    dashboardPage.verifyWidgetVisible(WIDGET_LOCATION);
    dashboardPage.verifyChartRendered(WIDGET_LOCATION);

    // Positive: widget is not in an empty/no-data state
    dashboardPage.verifyWidgetNotEmpty(WIDGET_LOCATION);

    // Negative: a fabricated location name must not appear as a legend label
    dashboardPage.verifyWidgetNotContainsLabel(WIDGET_LOCATION, 'Atlantis Office');

    // Negative: sub-unit-specific text must not bleed into this widget
    dashboardPage.verifyWidgetNotContainsLabel(WIDGET_LOCATION, 'Phantom Department');
  });

  // ── Invalid / non-HR widget types must not appear ────────────────────────

  it('should not display non-HR or fabricated widget types on the dashboard', () => {
    dashboardPage.verifyOnDashboard();

    // These widget titles belong to CRM or ERP systems, not an HR dashboard
    dashboardPage.verifyWidgetNotPresent('Sales Revenue');
    dashboardPage.verifyWidgetNotPresent('Inventory Management');
    dashboardPage.verifyWidgetNotPresent('Customer Pipeline');
  });
});
