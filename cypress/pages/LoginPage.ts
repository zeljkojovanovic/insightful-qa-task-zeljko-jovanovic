import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  private readonly usernameInput = 'input[name="username"]';
  private readonly passwordInput = 'input[name="password"]';
  private readonly submitButton = 'button[type="submit"]';
  private readonly alertText = '.oxd-alert-content-text';
  private readonly fieldError = '.oxd-input-field-error-message';

  visit(): void {
    cy.visit('/web/index.php/auth/login');
  }

  enterUsername(username: string): void {
    cy.get(this.usernameInput).clear().type(username);
  }

  enterPassword(password: string): void {
    cy.get(this.passwordInput).clear().type(password);
  }

  clickLoginButton(): void {
    cy.get(this.submitButton).click();
  }

  login(username: string, password: string): void {
    this.enterUsername(username);
    this.enterPassword(password);
    this.clickLoginButton();
  }

  // ── Assertions ──────────────────────────────────────────────────────────────

  verifyLoginSuccess(): void {
    cy.url().should('include', '/dashboard');
  }

  verifyInvalidCredentialsError(): void {
    cy.get(this.alertText)
      .should('be.visible')
      .and('contain.text', 'Invalid credentials');
  }

  verifyRequiredFieldErrors(): void {
    cy.get(this.fieldError)
      .should('have.length', 2)
      .each(($el) => {
        cy.wrap($el).should('be.visible').and('contain.text', 'Required');
      });
  }

  verifyStaysOnLoginPage(): void {
    cy.url().should('include', '/auth/login');
  }
}
