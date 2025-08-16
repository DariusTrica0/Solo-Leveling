const request = require('supertest');
const app = require('./server'); // sau ./server dacă testul e la rădăcină

describe('Testare API: Înregistrare și Login', () => {
  const timestamp = Date.now();
  const email = `test${timestamp}@example.com`;
  const password = '123456';
  const username = `user${timestamp}`;

  it('creează un utilizator nou', async () => {
    const res = await request(app)
      .post('/register')
      .send({ username, email, password });

    expect(res.statusCode).toBe(200);
    expect(res.body.message).toBe('Utilizator înregistrat cu succes!');
  });

  it('se autentifică cu datele nou create', async () => {
    const res = await request(app)
      .post('/login')
      .send({ email, password });

    expect(res.statusCode).toBe(200);
    expect(res.body.token).toBeDefined();
    expect(res.body.user).toHaveProperty('email', email);
  });
});
