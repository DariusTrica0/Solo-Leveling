describe('Logout utilizator', () => {
  const timestamp = Date.now();
  const email = `logout${timestamp}@test.com`;
  const password = 'testpassword';
  const username = `logoutuser${timestamp}`;

  before(() => {
    // Înregistrare utilizator nou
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

  it('se deloghează corect și curăță tokenul', () => {
    // Navighează la profil
    cy.visit('/profile');

    // Apasă Logout
    cy.get('.logout-button').click();

    // Verifică redirecționarea la login
    cy.url().should('include', '/login');

    // Verifică că localStorage a fost curățat
    cy.window().then((win) => {
      expect(win.localStorage.getItem('token')).to.be.null;
    });
  });
});
