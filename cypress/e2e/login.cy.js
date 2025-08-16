describe('Autentificare utilizator', () => {
  const email = `test${Date.now()}@example.com`;
  const password = 'testpassword';
  const username = 'testuser';

  it('se înregistrează și apoi se loghează', () => {
    // 1. Înregistrare
    cy.visit('/register');
    cy.get('input[placeholder="Nume utilizator"]').type(username);
    cy.get('input[placeholder="Email"]').type(email);
    cy.get('input[placeholder="Parolă"]').type(password);
    cy.get('input[type="submit"]').click();

    // 2. După redirect, mergem la login
    cy.wait(1000);
    cy.visit('/login');
    cy.get('input[type="email"]').type(email);
    cy.get('input[type="password"]').type(password);
    cy.get('input[type="submit"]').click();

    // 3. Verificăm dacă a avut loc autentificarea
    cy.url().should('eq', 'http://localhost:3000/');
    cy.contains(username).should('exist');
  });
});
