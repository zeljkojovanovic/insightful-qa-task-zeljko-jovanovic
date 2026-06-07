import { LoginPage } from '../pages/LoginPage';

describe('Login Functionality', () => {
  const loginPage = new LoginPage();

  beforeEach(() => {
    loginPage.visit();
  });

  it('should log in successfully with valid credentials', () => {
    loginPage.login(
      Cypress.env('adminUsername'),
      Cypress.env('adminPassword'),
    );
    loginPage.verifyLoginSuccess();
  });

  it('should show "Invalid credentials" error with wrong username and password', () => {
    loginPage.login('invalidUser', 'wrongPassword');
    loginPage.verifyInvalidCredentialsError();
  });

  it('should show "Invalid credentials" error with correct username but wrong password', () => {
    loginPage.login(Cypress.env('adminUsername'), 'WrongPassword1!');
    loginPage.verifyInvalidCredentialsError();
  });

  it('should show required-field validation errors when submitting an empty form', () => {
    loginPage.clickLoginButton();
    loginPage.verifyRequiredFieldErrors();
  });

  it('should stay on the login page after a failed login attempt', () => {
    loginPage.login('baduser', 'badpassword');
    loginPage.verifyStaysOnLoginPage();
  });
});
