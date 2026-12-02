jest.mock('../../src/middleware/felhasznalo', () => require('../helpers/auth').mockCurrentUser);

const request = require('supertest');
const app = require('../../src/app');
const { pool } = require('../../src/db');
const { resetDatabase } = require('../../scripts/db-setup');
const { USERS, asUser, asGuest } = require('../helpers/auth');

beforeAll(async () => {
  await resetDatabase();
});

afterAll(async () => {
  await pool.end();
});

describe('Kategóriák', () => {
  test('GET /api/categories: mindenki láthatja, receptszámmal, magyar ábécérendben', async () => {
    const res = await request(app).get('/api/categories');

    expect(res.status).toBe(200);
    expect(res.body.data.map((c) => c.name)).toEqual(['Desszert', 'Főétel', 'Főzelék', 'Leves', 'Saláta', 'Tészta']);
    expect(res.body.data.find((c) => c.name === 'Desszert').recipeCount).toBe(2);
  });

  test('létrehozás: vendég 401, normál felhasználó 403', async () => {
    const body = { name: 'Reggeli' };

    expect((await request(app).post('/api/categories').set(asGuest()).send(body)).status).toBe(401);
    expect((await request(app).post('/api/categories').set(asUser(USERS.anna)).send(body)).status).toBe(403);
  });

  let createdId;

  test('admin létrehozhat kategóriát (201)', async () => {
    const res = await request(app)
      .post('/api/categories')
      .set(asUser(USERS.admin))
      .send({ name: '  Reggeli ' });

    expect(res.status).toBe(201);
    expect(res.body.data).toEqual({ id: expect.any(Number), name: 'Reggeli', recipeCount: 0 });
    createdId = res.body.data.id;
  });

  test('foglalt névre 409', async () => {
    const res = await request(app).post('/api/categories').set(asUser(USERS.admin)).send({ name: 'Leves' });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('CATEGORY_EXISTS');
  });

  test('túl rövid vagy hiányzó név: 400', async () => {
    expect((await request(app).post('/api/categories').set(asUser(USERS.admin)).send({ name: 'I' })).status).toBe(400);
    expect((await request(app).post('/api/categories').set(asUser(USERS.admin)).send({})).status).toBe(400);
  });

  test('admin módosíthatja; nem létezőre 404', async () => {
    const res = await request(app)
      .put(`/api/categories/${createdId}`)
      .set(asUser(USERS.admin))
      .send({ name: 'Reggeli és brunch' });

    expect(res.status).toBe(200);
    expect(res.body.data.name).toBe('Reggeli és brunch');

    const missing = await request(app).put('/api/categories/999').set(asUser(USERS.admin)).send({ name: 'X1' });
    expect(missing.status).toBe(404);
  });

  test('használatban lévő kategória nem törölhető (409)', async () => {
    const res = await request(app).delete('/api/categories/1').set(asUser(USERS.admin));

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('CATEGORY_IN_USE');
  });

  test('üres kategória törölhető (204)', async () => {
    const res = await request(app).delete(`/api/categories/${createdId}`).set(asUser(USERS.admin));

    expect(res.status).toBe(204);
  });
});

describe('Alapanyagok', () => {
  test('GET /api/ingredients?q= : a név bármely részére keres', async () => {
    const res = await request(app).get('/api/ingredients').query({ q: 'paprika' });

    expect(res.status).toBe(200);
    expect(res.body.data.map((i) => i.name)).toEqual(['kaliforniai paprika', 'pirospaprika-őrlemény', 'zöldpaprika']);
  });

  test('a keresőszóval kezdődő találatok kerülnek előre', async () => {
    const res = await request(app).get('/api/ingredients').query({ q: 'cs' });
    const names = res.body.data.map((i) => i.name);

    // 'csiperkegomba', 'csirkecomb' kezdődik így, 'paradicsom...' csak tartalmazza
    expect(names.slice(0, 2)).toEqual(['csiperkegomba', 'csirkecomb']);
    expect(names.length).toBeGreaterThan(2);
  });

  test('limit paraméter', async () => {
    const res = await request(app).get('/api/ingredients?limit=5');

    expect(res.body.data).toHaveLength(5);
  });

  test('POST /api/ingredients: vendég nem hozhat létre alapanyagot (401)', async () => {
    const res = await request(app).post('/api/ingredients').set(asGuest()).send({ name: 'kókusztej' });

    expect(res.status).toBe(401);
  });

  test('bejelentkezett felhasználó új alapanyagot hoz létre, a név egységesítve (201)', async () => {
    const res = await request(app)
      .post('/api/ingredients')
      .set(asUser(USERS.anna))
      .send({ name: '  Kókusz   Tej ' });

    expect(res.status).toBe(201);
    expect(res.body.data).toEqual({ id: expect.any(Number), name: 'kókusz tej' });

    const search = await request(app).get('/api/ingredients').query({ q: 'kókusz' });
    expect(search.body.data.map((i) => i.name)).toContain('kókusz tej');
  });

  test('már létező alapanyagnál nem lesz duplikátum, a meglévőt adja vissza (200)', async () => {
    const res = await request(app).post('/api/ingredients').set(asUser(USERS.peter)).send({ name: 'Tojás' });

    expect(res.status).toBe(200);
    expect(res.body.data).toEqual({ id: 17, name: 'tojás' });

    const [[{ db }]] = await pool.query("SELECT COUNT(*) AS db FROM ingredients WHERE name = 'tojás'");
    expect(db).toBe(1);
  });

  test.each([
    ['üres név', ''],
    ['túl rövid', 'a'],
    ['HTML jelek', '<script>'],
    ['nem szöveg', 123],
  ])('érvénytelen név: %s (400)', async (_label, name) => {
    const res = await request(app).post('/api/ingredients').set(asUser(USERS.anna)).send({ name });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});
