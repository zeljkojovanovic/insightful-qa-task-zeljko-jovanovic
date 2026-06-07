import { VacanciesPage } from '../pages/VacanciesPage';

/**
 * Recruitment – Job Vacancies search and filter suite.
 *
 * The filter panel on this page contains four dropdown fields only
 * (Job Title, Vacancy, Hiring Manager, Status) — there is no free-text input.
 * "No results" is achieved by filtering for Status = Closed, which has no
 * matching records in the demo dataset.
 */
describe('Recruitment – Job Vacancies Search', () => {
  const vacanciesPage = new VacanciesPage();

  beforeEach(() => {
    cy.login(Cypress.env('adminUsername'), Cypress.env('adminPassword'));
    vacanciesPage.visit();
  });

  // ── 1. Default search ─────────────────────────────────────────────────────

  it('should display vacancies when searching with no filters applied', () => {
    vacanciesPage.clickSearch();

    // The demo dataset contains pre-seeded vacancies; the table must not be empty.
    vacanciesPage.verifyResultsNotEmpty();
  });

  // ── 2. No-match filter ────────────────────────────────────────────────────

  it('should show no results when filtering by a status with no matching vacancies', () => {
    // The demo dataset has no Closed vacancies, so this status yields no rows.
    vacanciesPage.selectStatus('Closed');
    vacanciesPage.clickSearch();

    // Positive: empty-state message is visible
    vacanciesPage.verifyNoResults();

    // Negative: no Active vacancy row should appear under a Closed filter
    vacanciesPage.verifyNoRowContainsText('Active');
  });

  // ── 3. Reset restores results and clears filters ──────────────────────────

  it('should clear all filters and restore results after clicking Reset', () => {
    // Start from a filtered, zero-result state
    vacanciesPage.selectStatus('Closed');
    vacanciesPage.clickSearch();
    vacanciesPage.verifyNoResults();

    vacanciesPage.clickReset();

    // Status filter must be cleared
    vacanciesPage.verifyStatusFilterIsReset();

    // All vacancies are visible again
    vacanciesPage.verifyResultsNotEmpty();
  });

  // ── 4. Status filter ──────────────────────────────────────────────────────

  it('should display only Active vacancies when filtering by Active status', () => {
    vacanciesPage.selectStatus('Active');
    vacanciesPage.clickSearch();

    // Positive: at least one Active vacancy exists in the demo dataset
    vacanciesPage.verifyResultsNotEmpty();

    // Negative: no result row may contain the Closed status label
    vacanciesPage.verifyNoRowContainsText('Closed');
  });
});
