describe('Questuri zilnice', () => {
  const timestamp = Date.now();
  const email = `quest${timestamp}@test.com`;
  const password = 'testpassword';
  const username = `questuser${timestamp}`;

  before(() => {
    // Înregistrare cont (UI)
    cy.visit('/register');
    cy.get('input[placeholder="Nume utilizator"]').type(username);
    cy.get('input[placeholder="Email"]').type(email);
    cy.get('input[placeholder="Parolă"]').type(password);
    cy.get('input[type="submit"]').click();
    cy.contains('Înregistrare reușită').should('exist');
  });

  beforeEach(() => {
    // Login înainte de fiecare test
    cy.visit('/login');
    cy.get('input[type="email"]').type(email);
    cy.get('input[type="password"]').type(password);
    cy.get('input[type="submit"]').click();
    cy.url().should('eq', 'http://localhost:3000/');
  });
    it('generează plan nutrițional personalizat', () => {
    cy.visit('/nutrition');

    cy.get('input[name="age"]').clear().type('28');
    cy.get('input[name="height"]').clear().type('175');
    cy.get('input[name="weight"]').clear().type('70');
    cy.get('input[name="preferences"]').clear().type('low-carb');
    cy.get('input[name="allergies"]').clear().type('gluten');
    cy.get('input[name="healthConditions"]').clear().type('diabet');
    cy.get('input[name="fitnessGoal"]').clear().type('slăbesc');

    cy.contains('Generează plan').click();
    cy.wait(2000);
    cy.contains('Luni').should('exist');
    });
});
