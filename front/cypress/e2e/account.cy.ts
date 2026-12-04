describe('Account et Logout', () => {
  beforeEach(() => {
    cy.login(false);
  });

  it('affiche les informations de l\'utilisateur', () => {
    cy.intercept('GET', '/api/user/1', {
      id: 1, email: 'john@test.com', firstName: 'John', lastName: 'Doe', admin: false,
    });

    cy.contains('Account').click();

    cy.contains('Name: John DOE');
    cy.contains('Email: john@test.com');
  });

  it('déconnecte l\'utilisateur', () => {
    cy.contains('Logout').click();

    cy.url().should('include', '/login');
    cy.contains('Login');
  });
});
