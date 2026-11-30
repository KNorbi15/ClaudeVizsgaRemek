// 8. szakasz: célzott biztonsági tesztek (támadási kísérletek az API ellen).
// A bejelentkezést itt a valódi cookie-s úton végezzük, ahogy a böngésző.
const request = require('supertest');
const app = require('../../src/app');
const { pool } = require('../../src/config/db');
const { resetDatabase } = require('../../scripts/db-setup');

const PASSWORD = 'Jelszo123!';

async function loggedInBrowser(email) {
  const agent = request.agent(app);
  const csrf = (await agent.get('/api/auth/csrf')).body.data.csrfToken;
  const res = await agent.post('/api/auth/login').set('X-CSRF-Token', csrf).send({ email, password: PASSWORD });
  expect(res.status).toBe(200);
  return { agent, csrf };
}

beforeAll(async () => {
  await resetDatabase();
});

afterAll(async () => {
  await pool.end();
});

describe('SQL injection', () => {
  test('a keresőszóban lévő SQL kód szövegként kezelődik, nem fut le', async () => {
    const res = await request(app).get('/api/recipes').query({ q: "' OR 1=1 -- " });

    expect(res.status).toBe(200);
    expect(res.body.data.items).toHaveLength(0);
  });

  test('DROP TABLE kísérlet a keresőben: a tábla megmarad', async () => {
    await request(app).get('/api/recipes').query({ q: "x'; DROP TABLE recipes; -- " });
    const [[row]] = await pool.query('SELECT COUNT(*) AS count FROM recipes');

    expect(row.count).toBe(8);
  });

  test('SQL kód a bejelentkezési e-mailben: 400 vagy 401, sosem sikeres belépés', async () => {
    const agent = request.agent(app);
    const csrf = (await agent.get('/api/auth/csrf')).body.data.csrfToken;
    const res = await agent.post('/api/auth/login').set('X-CSRF-Token', csrf).send({ email: "admin@example.com' -- ", password: 'x' });

    expect([400, 401]).toContain(res.status);
    expect(res.body.success).toBe(false);
  });

  test('a rendezési paraméterbe nem lehet SQL-t írni (csak engedélyezett érték)', async () => {
    const res = await request(app).get('/api/recipes').query({ sort: 'title; DROP TABLE users' });

    expect(res.status).toBe(400);
  });
});

describe('XSS (tárolt szkript)', () => {
  test('a HTML-t tartalmazó hozzászólás változatlan szövegként tárolódik és jön vissza', async () => {
    const { agent, csrf } = await loggedInBrowser('peter@example.com');
    const body = '<img src=x onerror="alert(1)">';
    const res = await agent.post('/api/recipes/1/comments').set('X-CSRF-Token', csrf).send({ body });

    expect(res.status).toBe(201);
    expect(res.body.data.body).toBe(body);
    // A válasz JSON, nem HTML, így a böngésző nem futtatja; a frontend textContent-tel írja ki.
    expect(res.headers['content-type']).toMatch(/application\/json/);
  });

  test('a Content-Security-Policy tiltja az inline szkripteket', async () => {
    const res = await request(app).get('/');
    const csp = res.headers['content-security-policy'];

    const scriptSrc = csp.split(';').find((part) => part.startsWith('script-src '));

    expect(scriptSrc).toBe("script-src 'self'");
    expect(csp).toContain("script-src-attr 'none'"); // onclick="..." attribútumok sem futnak
  });
});

describe('Biztonsági fejlécek és cookie-k', () => {
  test('helmet fejlécek, és nem derül ki, hogy Express fut', async () => {
    const res = await request(app).get('/api/health');

    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-frame-options']).toBe('SAMEORIGIN');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });

  test('a munkamenet-cookie HttpOnly és SameSite, JavaScriptből nem olvasható', async () => {
    const agent = request.agent(app);
    const csrf = (await agent.get('/api/auth/csrf')).body.data.csrfToken;
    const res = await agent.post('/api/auth/login').set('X-CSRF-Token', csrf).send({ email: 'anna@example.com', password: PASSWORD });
    const cookie = res.headers['set-cookie'].find((c) => c.startsWith('rh_session='));

    expect(cookie).toMatch(/HttpOnly/);
    expect(cookie).toMatch(/SameSite=Lax/);
  });
});

describe('Érzékeny adatok', () => {
  test('a jelszó-hash egyik felhasználói válaszban sem szerepel', async () => {
    const admin = await loggedInBrowser('admin@example.com');
    const responses = [
      await admin.agent.get('/api/auth/me'),
      await admin.agent.get('/api/users/me'),
      await admin.agent.get('/api/admin/users'),
      await request(app).get('/api/users/2'),
      await request(app).get('/api/recipes/1'),
    ];

    for (const res of responses) {
      expect(res.status).toBe(200);
      expect(JSON.stringify(res.body)).not.toMatch(/password|\$2[aby]\$/i);
    }
  });

  test('a .env és a backend forráskódja nem tölthető le a webszerverről', async () => {
    for (const path of ['/.env', '/../backend/.env', '/%2e%2e/backend/src/config/index.js', '/backend/package.json']) {
      const res = await request(app).get(path);
      expect(res.status).toBe(404);
    }
  });
});

describe('Hibás és túl nagy kérések', () => {
  test('hibás JSON: 400, a szerver nem omlik össze', async () => {
    const { agent, csrf } = await loggedInBrowser('anna@example.com');
    const res = await agent.post('/api/recipes').set('X-CSRF-Token', csrf).set('Content-Type', 'application/json').send('{"title": ');

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_JSON');
  });

  test('100 kB-nál nagyobb kéréstörzs: 413', async () => {
    const { agent, csrf } = await loggedInBrowser('anna@example.com');
    const res = await agent.post('/api/recipes/1/comments').set('X-CSRF-Token', csrf).send({ body: 'a'.repeat(150 * 1024) });

    expect(res.status).toBe(413);
    expect(res.body.error.code).toBe('PAYLOAD_TOO_LARGE');
  });

  test('ismeretlen API útvonal: JSON 404', async () => {
    const res = await request(app).get('/api/nincs-ilyen');

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });
});

describe('Jogosultság megkerülése', () => {
  test('más felhasználó receptjét az azonosító átírásával sem lehet módosítani', async () => {
    const { agent, csrf } = await loggedInBrowser('eszter@example.com');
    const [[recipe]] = await pool.query('SELECT id FROM recipes WHERE user_id <> 4 LIMIT 1');
    const res = await agent.delete(`/api/recipes/${recipe.id}`).set('X-CSRF-Token', csrf);

    expect(res.status).toBe(403);
  });

  test('normál felhasználó nem tilthat le senkit (403)', async () => {
    const { agent, csrf } = await loggedInBrowser('anna@example.com');
    const res = await agent.patch('/api/admin/users/3').set('X-CSRF-Token', csrf).send({ isActive: false });

    expect(res.status).toBe(403);
  });
});
