// Commande personnalisée : se connecter via l'écran de login, avec un back-end simulé par cy.intercept.
declare global {
  namespace Cypress {
    interface Chainable {
      login(admin: boolean): Chainable<void>;
    }
  }
}

Cypress.Commands.add('login', (admin: boolean) => {
  cy.intercept('POST', '/api/auth/login', {
    body: { token: 'jwt', type: 'Bearer', id: 1, username: 'yoga@studio.com', firstName: 'Admin', lastName: 'Admin', admin },
  });
  cy.intercept('GET', '/api/session', { fixture: 'sessions.json' }).as('sessions');

  cy.visit('/login');
  cy.get('input[formControlName=email]').type('yoga@studio.com');
  cy.get('input[formControlName=password]').type('test!1234');
  cy.get('button[type=submit]').click();
  cy.wait('@sessions');
});

export {};
