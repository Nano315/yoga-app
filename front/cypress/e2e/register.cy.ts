describe('Register', () => {
  beforeEach(() => {
    cy.visit('/register');
    cy.get('input[formControlName=firstName]').type('John');
    cy.get('input[formControlName=lastName]').type('Doe');
    cy.get('input[formControlName=email]').type('john@test.com');
  });

  it('crée le compte et redirige vers le login', () => {
    cy.intercept('POST', '/api/auth/register', { statusCode: 200 }).as('register');

    cy.get('input[formControlName=password]').type('password');
    cy.get('button[type=submit]').click();

    cy.wait('@register');
    cy.url().should('include', '/login');
  });

  it('désactive le bouton Submit si un champ obligatoire est vide', () => {
    cy.get('button[type=submit]').should('be.disabled');
  });
});
