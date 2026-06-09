import { LoginPage } from '../pages/LoginPage';

describe('Login Functionality', () => {
  const loginPage = new LoginPage();

  beforeEach(function () {
    cy.fixture('credentials').as('creds');
    loginPage.visit();
  });

  it('should log in successfully with valid credentials', () => {
    loginPage.login(
      Cypress.env('adminUsername'),
      Cypress.env('adminPassword'),
    );
    loginPage.verifyLoginSuccess();
  });

  it('should show "Invalid credentials" error with wrong username and password', function () {
    loginPage.login(this.creds.invalid.username, this.creds.invalid.password);
    loginPage.verifyInvalidCredentialsError();
  });

  it('should show "Invalid credentials" error with correct username but wrong password', function () {
    loginPage.login(Cypress.env('adminUsername'), this.creds.wrongPassword.password);
    loginPage.verifyInvalidCredentialsError();
  });

  it('should show required-field validation errors when submitting an empty form', () => {
    loginPage.clickLoginButton();
    loginPage.verifyRequiredFieldErrors();
  });

  it('should stay on the login page after a failed login attempt', function () {
    loginPage.login(this.creds.badLogin.username, this.creds.badLogin.password);
    loginPage.verifyStaysOnLoginPage();
  });
});
