// Kedvencek, értékelések, hozzászólások és admin moderáció tesztjei.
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

describe('Kedvencek', () => {
  test('saját kedvencek listája, legutóbb mentett elöl', async () => {
    const res = await request(app).get('/api/favorites').set(asUser(USERS.peter));

    expect(res.status).toBe(200);
    expect(res.body.data.items.map((r) => r.id).sort()).toEqual([1, 2, 8]);
    expect(res.body.data.pagination.totalItems).toBe(3);
  });

  test('vendég nem éri el (401)', async () => {
    expect((await request(app).get('/api/favorites')).status).toBe(401);
    expect((await request(app).post('/api/favorites/1').set(asGuest())).status).toBe(401);
  });

  test('hozzáadás: először 201, másodszor 200 (nem duplikál)', async () => {
    const first = await request(app).post('/api/favorites/3').set(asUser(USERS.peter));
    const second = await request(app).post('/api/favorites/3').set(asUser(USERS.peter));

    expect(first.status).toBe(201);
    expect(second.status).toBe(200);
    const [[{ n }]] = await pool.query('SELECT COUNT(*) AS n FROM favorites WHERE user_id = 3 AND recipe_id = 3');
    expect(n).toBe(1);
  });

  test('a recept részleteiben látszik, hogy kedvenc', async () => {
    const res = await request(app).get('/api/recipes/3').set(asUser(USERS.peter));

    expect(res.body.data.viewer).toEqual({ isFavorite: true, myRating: null });
  });

  test('vendégnek nincs viewer adat', async () => {
    const res = await request(app).get('/api/recipes/3');

    expect(res.body.data.viewer).toBeNull();
  });

  test('nem létező recept: 404', async () => {
    expect((await request(app).post('/api/favorites/999').set(asUser(USERS.peter))).status).toBe(404);
  });

  test('eltávolítás: 204, másodszor 404', async () => {
    expect((await request(app).delete('/api/favorites/3').set(asUser(USERS.peter))).status).toBe(204);
    expect((await request(app).delete('/api/favorites/3').set(asUser(USERS.peter))).status).toBe(404);
  });
});

describe('Értékelések', () => {
  test('új értékelés, majd módosítás: egy felhasználónak egy értékelése marad', async () => {
    const first = await request(app).put('/api/recipes/7/rating').set(asUser(USERS.peter)).send({ score: 3 });
    expect(first.status).toBe(200);
    expect(first.body.data).toEqual({ myRating: 3, rating: { average: 3, count: 1 } });

    const second = await request(app).put('/api/recipes/7/rating').set(asUser(USERS.peter)).send({ score: 5 });
    expect(second.body.data).toEqual({ myRating: 5, rating: { average: 5, count: 1 } });
  });

  test('az átlag több értékelésből számolódik', async () => {
    const res = await request(app).put('/api/recipes/7/rating').set(asUser(USERS.eszter)).send({ score: 4 });

    expect(res.body.data.rating).toEqual({ average: 4.5, count: 2 });
  });

  test('a recept részleteiben látszik a saját értékelés', async () => {
    const res = await request(app).get('/api/recipes/7').set(asUser(USERS.peter));

    expect(res.body.data.viewer.myRating).toBe(5);
    expect(res.body.data.rating).toEqual({ average: 4.5, count: 2 });
  });

  test('csak 1–5 közötti egész szám fogadható el', async () => {
    for (const score of [0, 6, 2.5, 'öt']) {
      const res = await request(app).put('/api/recipes/7/rating').set(asUser(USERS.peter)).send({ score });
      expect(res.status).toBe(400);
    }
  });

  test('saját receptet nem lehet értékelni (403)', async () => {
    const res = await request(app).put('/api/recipes/7/rating').set(asUser(USERS.anna)).send({ score: 5 });

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('OWN_RECIPE');
  });

  test('vendég 401, nem létező recept 404', async () => {
    expect((await request(app).put('/api/recipes/7/rating').set(asGuest()).send({ score: 5 })).status).toBe(401);
    expect((await request(app).put('/api/recipes/999/rating').set(asUser(USERS.peter)).send({ score: 5 })).status).toBe(404);
  });

  test('értékelés visszavonása', async () => {
    const res = await request(app).delete('/api/recipes/7/rating').set(asUser(USERS.peter));

    expect(res.status).toBe(200);
    expect(res.body.data).toEqual({ myRating: null, rating: { average: 4, count: 1 } });
    expect((await request(app).delete('/api/recipes/7/rating').set(asUser(USERS.peter))).status).toBe(404);
  });
});

describe('Hozzászólások', () => {
  let commentId;

  test('listázás bárkinek, legújabb elöl, szerzővel', async () => {
    const res = await request(app).get('/api/recipes/1/comments');

    expect(res.status).toBe(200);
    expect(res.body.data.items).toHaveLength(2);
    expect(res.body.data.items[0].author.username).toBe('nagyeszter');
    expect(res.body.data.pagination.totalItems).toBe(2);
  });

  test('bejelentkezve hozzá lehet szólni (201)', async () => {
    const res = await request(app).post('/api/recipes/1/comments').set(asUser(USERS.anna)).send({ body: '  Köszönöm a visszajelzéseket!  ' });

    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({ body: 'Köszönöm a visszajelzéseket!', author: { id: 2 } });
    commentId = res.body.data.id;
  });

  test('üres vagy túl hosszú hozzászólás: 400', async () => {
    expect((await request(app).post('/api/recipes/1/comments').set(asUser(USERS.anna)).send({ body: ' ' })).status).toBe(400);
    expect((await request(app).post('/api/recipes/1/comments').set(asUser(USERS.anna)).send({ body: 'x'.repeat(1001) })).status).toBe(400);
  });

  test('vendég nem szólhat hozzá (401)', async () => {
    expect((await request(app).post('/api/recipes/1/comments').set(asGuest()).send({ body: 'Szia!' })).status).toBe(401);
  });

  test('más hozzászólását nem lehet törölni (403)', async () => {
    expect((await request(app).delete(`/api/comments/${commentId}`).set(asUser(USERS.peter))).status).toBe(403);
  });

  test('a saját hozzászólás törölhető (204)', async () => {
    expect((await request(app).delete(`/api/comments/${commentId}`).set(asUser(USERS.anna))).status).toBe(204);
    expect((await request(app).delete(`/api/comments/${commentId}`).set(asUser(USERS.anna))).status).toBe(404);
  });

  test('egy receptnél egy hozzászólás: az újabb felülírja a régit (200)', async () => {
    const res = await request(app).post('/api/recipes/2/comments').set(asUser(USERS.peter)).send({ body: 'Másodszor is elkészítettem.' });

    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({ body: 'Másodszor is elkészítettem.', score: 4 });
    const list = await request(app).get('/api/recipes/2/comments');
    expect(list.body.data.items).toHaveLength(1);
  });

  test('az admin bármely hozzászólást törölhet (moderáció), az értékelés megmarad', async () => {
    const list = await request(app).get('/api/recipes/1/comments');
    const { id, author, score } = list.body.data.items[0]; // Nagy Eszter, 5 csillag

    expect((await request(app).delete(`/api/comments/${id}`).set(asUser(USERS.admin))).status).toBe(204);
    const [[sor]] = await pool.query('SELECT score, body FROM reviews WHERE id = ?', [id]);
    expect(author.username).toBe('nagyeszter');
    expect(sor).toEqual({ score, body: null });
    const recept = await request(app).get('/api/recipes/1');
    expect(recept.body.data.rating.count).toBe(3);
  });

  test('értékelés visszavonásakor a hozzászólás megmarad', async () => {
    const res = await request(app).delete('/api/recipes/5/rating').set(asUser(USERS.eszter));

    expect(res.status).toBe(200);
    const list = await request(app).get('/api/recipes/5/comments');
    expect(list.body.data.items[0]).toMatchObject({ body: 'Kicsit több fokhagymával még jobb.', score: null });
  });

  test('nem létező recept kommentjei: 404', async () => {
    expect((await request(app).get('/api/recipes/999/comments')).status).toBe(404);
  });
});

describe('Admin: felhasználók kezelése', () => {
  test('a felhasználók listája csak adminnak érhető el', async () => {
    expect((await request(app).get('/api/admin/users')).status).toBe(401);
    expect((await request(app).get('/api/admin/users').set(asUser(USERS.anna))).status).toBe(403);

    const res = await request(app).get('/api/admin/users').set(asUser(USERS.admin));
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(4);
    expect(res.body.data[0]).toHaveProperty('recipeCount');
    expect(JSON.stringify(res.body)).not.toMatch(/password/i);
  });

  test('letiltás: a felhasználó munkamenete törlődik', async () => {
    await pool.query("UPDATE users SET session_token = REPEAT('a', 64), session_expires = NOW() + INTERVAL 1 DAY WHERE id = 4");

    const res = await request(app).patch('/api/admin/users/4').set(asUser(USERS.admin)).send({ isActive: false });

    expect(res.status).toBe(200);
    expect(res.body.data.isActive).toBe(false);
    const [[{ token }]] = await pool.query('SELECT session_token AS token FROM users WHERE id = 4');
    expect(token).toBeNull();
  });

  test('letiltott felhasználó nyilvános profilja nem látszik', async () => {
    expect((await request(app).get('/api/users/4')).status).toBe(404);
  });

  test('újra engedélyezés', async () => {
    const res = await request(app).patch('/api/admin/users/4').set(asUser(USERS.admin)).send({ isActive: true });

    expect(res.body.data.isActive).toBe(true);
  });

  test('saját magát nem tilthatja le, hibás érték 400, nem létező 404', async () => {
    expect((await request(app).patch('/api/admin/users/1').set(asUser(USERS.admin)).send({ isActive: false })).status).toBe(400);
    expect((await request(app).patch('/api/admin/users/2').set(asUser(USERS.admin)).send({ isActive: 'nem' })).status).toBe(400);
    expect((await request(app).patch('/api/admin/users/999').set(asUser(USERS.admin)).send({ isActive: false })).status).toBe(404);
  });
});
