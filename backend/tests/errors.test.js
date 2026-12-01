const express = require('express');

// Ezek a tesztek nem használnak adatbázist.
jest.mock('../src/config/db', () => ({ ping: jest.fn().mockResolvedValue(true) }));
const request = require('supertest');
const app = require('../src/app');
const AppError = require('../src/utils/AppError');
const errorHandler = require('../src/middleware/errorHandler');

describe('Egységes hibakezelés', () => {
  test('ismeretlen API útvonalra 404-es JSON hibát ad', async () => {
    const res = await request(app).get('/api/nincs-ilyen');

    expect(res.status).toBe(404);
    expect(res.body).toEqual({
      success: false,
      error: { code: 'NOT_FOUND', message: expect.stringContaining('/api/nincs-ilyen') },
    });
  });

  test('hibás JSON törzsre 400-as hibát ad', async () => {
    const res = await request(app)
      .post('/api/health')
      .set('Content-Type', 'application/json')
      .send('{"rossz json":');

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_JSON');
  });

  test('AppError esetén a megadott státuszkódot és üzenetet adja vissza', async () => {
    const testApp = express();
    testApp.get('/hiba', () => {
      throw new AppError(409, 'CONFLICT', 'Ez az e-mail cím már foglalt.', { field: 'email' });
    });
    testApp.use(errorHandler);

    const res = await request(testApp).get('/hiba');

    expect(res.status).toBe(409);
    expect(res.body.error).toEqual({
      code: 'CONFLICT',
      message: 'Ez az e-mail cím már foglalt.',
      details: { field: 'email' },
    });
  });

  test('váratlan (async) hiba esetén 500-at ad, belső részletek nélkül', async () => {
    const testApp = express();
    testApp.get('/hiba', async () => {
      throw new Error('titkos belső részlet');
    });
    testApp.use(errorHandler);

    const res = await request(testApp).get('/hiba');

    expect(res.status).toBe(500);
    expect(res.body.error.code).toBe('INTERNAL_ERROR');
    expect(JSON.stringify(res.body)).not.toContain('titkos');
  });
});

describe('Adatbázis-hibák érthető üzenettel', () => {
  function appThrowing(code) {
    const testApp = express();
    testApp.get('/hiba', async () => {
      throw Object.assign(new Error('mysql belső üzenet'), { code });
    });
    testApp.use(errorHandler);
    return testApp;
  }

  test('nem fut a MySQL: 503 DATABASE_UNAVAILABLE', async () => {
    const res = await request(appThrowing('ECONNREFUSED')).get('/hiba');

    expect(res.status).toBe(503);
    expect(res.body.error.code).toBe('DATABASE_UNAVAILABLE');
  });

  test('hiányzó adatbázis, tábla vagy oszlop: 503 DATABASE_NOT_READY, a db:reset parancs megnevezésével', async () => {
    for (const code of ['ER_BAD_DB_ERROR', 'ER_NO_SUCH_TABLE', 'ER_BAD_FIELD_ERROR']) {
      const res = await request(appThrowing(code)).get('/hiba');

      expect(res.status).toBe(503);
      expect(res.body.error.code).toBe('DATABASE_NOT_READY');
      expect(res.body.error.message).toContain('npm run db:reset');
      expect(JSON.stringify(res.body)).not.toContain('mysql belső');
    }
  });
});

describe('Frontend kiszolgálása', () => {
  test('a főoldal HTML-t ad vissza', async () => {
    const res = await request(app).get('/');

    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/text\/html/);
    expect(res.text).toContain('RecipeHub');
  });
});
