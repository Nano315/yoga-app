describe('Sessions (admin)', () => {
  beforeEach(() => {
    // le détail d'une session renvoie la première session du fichier fixture
    cy.fixture('sessions.json').then((sessions) => {
      cy.intercept('GET', '/api/session/1', sessions[0]);
    });
    cy.intercept('GET', '/api/teacher', [{ id: 1, firstName: 'Margot', lastName: 'DELAHAYE' }]);
    cy.intercept('GET', '/api/teacher/1', { id: 1, firstName: 'Margot', lastName: 'Delahaye' });
    cy.login(true);
  });

  it('affiche la liste des sessions avec les boutons Create et Detail', () => {
    cy.contains('Yoga du matin');
    cy.contains('button', 'Create');
    cy.contains('button', 'Detail');
  });

  it('affiche les informations de la session et le bouton Delete', () => {
    cy.contains('button', 'Detail').click();

    cy.contains('Yoga Du Matin');
    cy.contains('Margot DELAHAYE');
    cy.contains('0 attendees');
    cy.contains('Réveil en douceur');
    cy.contains('button', 'Delete');
  });

  it('crée une session', () => {
    cy.intercept('POST', '/api/session', { statusCode: 200, body: { id: 2 } }).as('create');

    cy.contains('button', 'Create').click();
    cy.get('input[formControlName=name]').type('Yoga du soir');
    cy.get('input[formControlName=date]').type('2026-12-02');
    cy.get('mat-select[formControlName=teacher_id]').click();
    cy.contains('mat-option', 'Margot').click();
    cy.get('textarea[formControlName=description]').type('Relaxation');
    cy.get('button[type=submit]').click();

    cy.wait('@create').its('request.body').should('deep.include', { name: 'Yoga du soir', teacher_id: 1 });
    cy.url().should('match', /\/sessions$/);
  });

  it('affiche une erreur à la création si un champ obligatoire est vide', () => {
    cy.contains('button', 'Create').click();
    cy.get('input[formControlName=name]').type('Yoga du soir');

    cy.get('button[type=submit]').should('be.disabled');
  });

  it('modifie une session', () => {
    cy.intercept('PUT', '/api/session/1', { statusCode: 200, body: { id: 1 } }).as('update');

    cy.contains('button', 'Edit').click();
    cy.get('input[formControlName=name]').should('have.value', 'Yoga du matin').clear().type('Yoga modifié');
    cy.get('button[type=submit]').click();

    cy.wait('@update').its('request.body.name').should('eq', 'Yoga modifié');
    cy.url().should('match', /\/sessions$/);
  });

  it('affiche une erreur à la modification si un champ obligatoire est vide', () => {
    cy.contains('button', 'Edit').click();
    cy.get('input[formControlName=name]').clear();

    cy.get('button[type=submit]').should('be.disabled');
  });

  it('supprime une session', () => {
    cy.intercept('DELETE', '/api/session/1', { statusCode: 200 }).as('delete');

    cy.contains('button', 'Detail').click();
    cy.contains('button', 'Delete').click();

    cy.wait('@delete');
    cy.url().should('match', /\/sessions$/);
  });
});
