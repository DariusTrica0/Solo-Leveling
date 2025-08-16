const request = require('supertest');
const app = require('./server');

describe('Flow: quest completions și bonusuri', () => {
  const timestamp = Date.now();
  const email = `user${timestamp}@test.com`;
  const password = '123456';
  const username = `user${timestamp}`;

  let token;

  beforeAll(async () => {
    await request(app).post('/register').send({ username, email, password });
    const loginRes = await request(app).post('/login').send({ email, password });
    token = loginRes.body.token;
  });

  it('completare 3 questuri și adăugare puncte bonus', async () => {
    //  Setăm 3 questuri zilnice 
    const dailyQuests = [
      { name: "20 Flotari", target: 20 },
      { name: "15 Abdomene", target: 15 },
      { name: "1 Minut Plank", target: 1 }
    ];

    await request(app)
      .put('/updateUser')
      .set('Authorization', `Bearer ${token}`)
      .send({ dailyQuests });

    // Trimitem progresul 
    const questProgress = {
      "20 Flotari": 20,
      "15 Abdomene": 15,
      "1 Minut Plank": 1
    };

    await request(app)
      .put('/updateUser')
      .set('Authorization', `Bearer ${token}`)
      .send({ questProgress });

    //Incrementăm scorul 
    const totalCompletedQuests = 3;
    await request(app)
      .put('/updateUser')
      .set('Authorization', `Bearer ${token}`)
      .send({ totalCompletedQuests });

    // setam bonus Damage
    const res = await request(app)
      .put('/updateUser')
      .set('Authorization', `Bearer ${token}`)
      .send({ damageBonus: 2 });

    expect(res.statusCode).toBe(200);
    expect(res.body.user.damageBonus).toBe(2);
    expect(res.body.user.totalCompletedQuests).toBe(3);
  });
});
