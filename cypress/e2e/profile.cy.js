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
    it('afișează profilul corect după autentificare', () => {
    cy.visit('/profile');
    cy.contains('Profil').should('exist');
    cy.contains('Nume utilizator:').should('exist');
    cy.contains('Questuri completate:').should('exist');
    });
});    