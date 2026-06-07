import './commands';
import 'cypress-mochawesome-reporter/register';

// OrangeHRM's SPA fires this error during page transitions (Vue component
// cleanup accessing a null document). It is an app-level bug unrelated to
// test correctness, so we suppress it to prevent it from aborting cy.session()
// or other Cypress commands that internally trigger navigation.
Cypress.on('uncaught:exception', (err) => {
  if (err.message.includes("Cannot read properties of null (reading 'document')")) {
    return false;
  }
});
