describe('Login', () => {
  it('connecte l\'utilisateur et affiche les sessions', () => {
    cy.login(true);

    cy.url().should('include', '/sessions');
  });

  it('affiche une erreur en cas de mauvais login / mot de passe', () => {
    cy.intercept('POST', '/api/auth/login', { statusCode: 401 });

    cy.visit('/login');
    cy.get('input[formControlName=email]').type('yoga@studio.com');
    cy.get('input[formControlName=password]').type('mauvais');
    cy.get('button[type=submit]').click();

    cy.get('.error').should('contain', 'An error occurred');
    cy.url().should('include', '/login');
  });

  it('désactive le bouton Submit si un champ obligatoire est vide', () => {
    cy.visit('/login');
    cy.get('input[formControlName=email]').type('yoga@studio.com');

    cy.get('button[type=submit]').should('be.disabled');
  });
});
