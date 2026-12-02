// A bejelentkezési próbálkozások korlátozásának egységtesztje (adatbázis nélkül).
const express = require('express');
const request = require('supertest');

jest.mock('../src/db', () => ({}));

const probalkozasKorlat = require('../src/middleware/korlat');

test('a korlát elérése után 429-es hibát ad', async () => {
  const app = express();
  app.post('/login', probalkozasKorlat(3), (req, res) => res.json({ ok: true }));

  for (let i = 0; i < 3; i += 1) {
    expect((await request(app).post('/login')).status).toBe(200);
  }
  const blocked = await request(app).post('/login');

  expect(blocked.status).toBe(429);
  expect(blocked.body.error.code).toBe('TOO_MANY_REQUESTS');
});
