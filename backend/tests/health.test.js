const request = require('supertest');

// Az adatbázis-modult lecseréljük egy álmodulra (mock), így a teszt
// adatbázis nélkül is fut, és mindkét esetet (elérhető / nem elérhető) ki tudjuk próbálni.
jest.mock('../src/config/db', () => ({ ping: jest.fn() }));

const db = require('../src/config/db');
const app = require('../src/app');

describe('GET /api/health', () => {
  test('ha az adatbázis elérhető, 200-at és egységes JSON választ ad', async () => {
    db.ping.mockResolvedValue(true);

    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/application\/json/);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('ok');
    expect(res.body.data.database).toBe('connected');
    expect(typeof res.body.data.uptimeSeconds).toBe('number');
    expect(Number.isNaN(Date.parse(res.body.data.timestamp))).toBe(false);
  });

  test('ha az adatbázis nem érhető el, 503-at ad', async () => {
    db.ping.mockResolvedValue(false);

    const res = await request(app).get('/api/health');

    expect(res.status).toBe(503);
    expect(res.body).toEqual({
      success: false,
      error: { code: 'DATABASE_UNAVAILABLE', message: 'Az adatbázis nem érhető el.' },
    });
  });

  test('biztonsági fejléceket küld (helmet)', async () => {
    db.ping.mockResolvedValue(true);

    const res = await request(app).get('/api/health');

    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });
});
