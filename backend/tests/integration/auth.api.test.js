// Hitelesítés tesztjei valódi munkamenet-cookie-kkal,
// pontosan úgy, ahogy a böngésző is használja az API-t.
const crypto = require('node:crypto');
const request = require('supertest');
const app = require('../../src/app');
const { pool } = require('../../src/db');
const { resetDatabase } = require('../../scripts/db-setup');

const PASSWORD = 'Jelszo123!';

// Egy "böngésző": a supertest agent megjegyzi a cookie-kat a kérések között.
async function newBrowser() {
  const agent = request.agent(app);
  return { agent };
}

async function loggedInBrowser(email, password = PASSWORD) {
  const browser = await newBrowser();
  const res = await browser.agent.post('/api/auth/login').send({ email, password });
  expect(res.status).toBe(200);
  return browser;
}

function sessionCookieOf(res) {
  return (res.headers['set-cookie'] || []).find((c) => c.startsWith('rh_session='));
}

beforeAll(async () => {
  await resetDatabase();
});

afterAll(async () => {
  await pool.end();
});

describe('CSRF védelem (SameSite=Strict cookie)', () => {
  test('a munkamenet-cookie SameSite=Strict, így más oldalról indított kéréshez a böngésző nem küldi el', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'anna@example.com', password: PASSWORD });
    const cookie = sessionCookieOf(res);

    expect(res.status).toBe(200);
    expect(cookie).toMatch(/SameSite=Strict/);
    expect(cookie).toMatch(/HttpOnly/);
  });

  test('cookie nélküli adatmódosító kérés vendégként fut, így védett végpontot nem ér el (401)', async () => {
    const res = await request(app).post('/api/recipes/1/comments').send({ body: 'Idegen oldalról küldve' });

    expect(res.status).toBe(401);
  });
});

describe('Regisztráció', () => {
  test('sikeres regisztráció: 201, be is jelentkeztet, jelszó-hash nincs a válaszban', async () => {
    const { agent } = await newBrowser();
    const res = await agent
      .post('/api/auth/register')
      .send({ username: 'tesztelek', email: ' Teszt.Elek@Example.com ', password: 'Titkos123', displayName: 'Teszt Elek' });

    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({ username: 'tesztelek', email: 'teszt.elek@example.com', role: 'user' });
    expect(JSON.stringify(res.body)).not.toMatch(/password|hash/i);

    const cookie = sessionCookieOf(res);
    expect(cookie).toMatch(/HttpOnly/);
    expect(cookie).toMatch(/SameSite=Strict/);

    const me = await agent.get('/api/auth/me');
    expect(me.status).toBe(200);
    expect(me.body.data.username).toBe('tesztelek');
  });

  test('a jelszó bcrypt hash-ként kerül az adatbázisba', async () => {
    const [[row]] = await pool.query("SELECT password_hash FROM users WHERE username = 'tesztelek'");

    expect(row.password_hash).toMatch(/^\$2b\$10\$/);
    expect(row.password_hash).not.toContain('Titkos123');
  });

  test('foglalt e-mail cím: 409', async () => {
    const { agent } = await newBrowser();
    const res = await agent.post('/api/auth/register')
      .send({ username: 'masvalaki', email: 'anna@example.com', password: 'Titkos123' });

    expect(res.status).toBe(409);
    expect(res.body.error.details[0].field).toBe('email');
  });

  test('foglalt felhasználónév: 409', async () => {
    const { agent } = await newBrowser();
    const res = await agent.post('/api/auth/register')
      .send({ username: 'kovacsanna', email: 'uj@example.com', password: 'Titkos123' });

    expect(res.status).toBe(409);
    expect(res.body.error.details[0].field).toBe('username');
  });

  test('hibás adatok: 400 mezőnkénti hibákkal', async () => {
    const { agent } = await newBrowser();
    const res = await agent.post('/api/auth/register')
      .send({ username: 'a b', email: 'nem-email', password: 'rovid' });

    expect(res.status).toBe(400);
    expect(res.body.error.details.map((d) => d.field)).toEqual(expect.arrayContaining(['username', 'email', 'password']));
  });

  test('szerepkört nem lehet regisztrációkor megadni', async () => {
    const { agent } = await newBrowser();
    const res = await agent.post('/api/auth/register')
      .send({ username: 'hacker', email: 'hacker@example.com', password: 'Titkos123', role: 'admin' });

    expect(res.status).toBe(201);
    expect(res.body.data.role).toBe('user');
  });
});

describe('Bejelentkezés és kijelentkezés', () => {
  test('rossz jelszó és nem létező e-mail ugyanazt a 401-es hibát adja', async () => {
    const { agent } = await newBrowser();
    const wrongPassword = await agent.post('/api/auth/login').send({ email: 'anna@example.com', password: 'Rossz1234' });
    const unknownEmail = await agent.post('/api/auth/login').send({ email: 'nincs@example.com', password: 'Rossz1234' });

    expect(wrongPassword.status).toBe(401);
    expect(unknownEmail.status).toBe(401);
    expect(wrongPassword.body.error).toEqual(unknownEmail.body.error);
  });

  test('sikeres bejelentkezés után a /me a felhasználót adja', async () => {
    const { agent } = await loggedInBrowser('admin@example.com');
    const res = await agent.get('/api/auth/me');

    expect(res.body.data).toMatchObject({ id: 1, username: 'admin', role: 'admin' });
  });

  test('bejelentkezés nélkül a /me null-t ad (vendég)', async () => {
    expect((await request(app).get('/api/auth/me')).body.data).toBeNull();
  });

  test('a munkamenet-tokent csak hash-elve tároljuk', async () => {
    const browser = await newBrowser();
    const res = await browser.agent.post('/api/auth/login')
      .send({ email: 'peter@example.com', password: PASSWORD });
    const token = sessionCookieOf(res).split(';')[0].split('=')[1];

    const [raw] = await pool.query('SELECT 1 FROM users WHERE session_token = ?', [token]);
    const hash = crypto.createHash('sha256').update(token).digest('hex');
    const [hashed] = await pool.query('SELECT 1 FROM users WHERE session_token = ?', [hash]);

    expect(raw).toHaveLength(0);
    expect(hashed).toHaveLength(1);
  });

  test('kijelentkezés után a régi cookie sem működik', async () => {
    const browser = await newBrowser();
    const login = await browser.agent.post('/api/auth/login')
      .send({ email: 'eszter@example.com', password: PASSWORD });
    const oldCookie = sessionCookieOf(login).split(';')[0];

    const logout = await browser.agent.post('/api/auth/logout');
    expect(logout.status).toBe(204);

    expect((await browser.agent.get('/api/auth/me')).body.data).toBeNull();
    expect((await request(app).get('/api/auth/me').set('Cookie', oldCookie)).body.data).toBeNull();
  });

  test('lejárt munkamenettel nem lehet belépni', async () => {
    const { agent } = await loggedInBrowser('anna@example.com');
    await pool.query('UPDATE users SET session_expires = NOW() - INTERVAL 1 MINUTE WHERE id = 2');

    expect((await agent.get('/api/auth/me')).body.data).toBeNull();
  });

  test('egyszerre egy munkamenet: új eszközön belépve a régi eszköz kijelentkezik', async () => {
    const phone = await loggedInBrowser('anna@example.com');
    const laptop = await loggedInBrowser('anna@example.com');

    expect((await laptop.agent.get('/api/auth/me')).body.data).toMatchObject({ id: 2 });
    expect((await phone.agent.get('/api/auth/me')).body.data).toBeNull();
  });
});

describe('Letiltott felhasználó', () => {
  test('letiltás után a meglévő munkamenete megszűnik, és nem tud belépni', async () => {
    const { agent } = await loggedInBrowser('peter@example.com');
    await pool.query('UPDATE users SET is_active = FALSE WHERE id = 3');

    expect((await agent.get('/api/auth/me')).body.data).toBeNull();

    const browser = await newBrowser();
    const res = await browser.agent.post('/api/auth/login')
      .send({ email: 'peter@example.com', password: PASSWORD });
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('ACCOUNT_DISABLED');

    await pool.query('UPDATE users SET is_active = TRUE WHERE id = 3');
  });
});

describe('Profil', () => {
  test('saját profil módosítása, a szerepkör nem írható át', async () => {
    const { agent } = await loggedInBrowser('anna@example.com');
    const res = await agent.put('/api/users/me')
      .send({ displayName: 'Anna K.', bio: 'Új bemutatkozás', role: 'admin' });

    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({ displayName: 'Anna K.', bio: 'Új bemutatkozás', role: 'user' });
  });

  test('túl hosszú bemutatkozás: 400', async () => {
    const { agent } = await loggedInBrowser('anna@example.com');
    const res = await agent.put('/api/users/me').send({ bio: 'x'.repeat(501) });

    expect(res.status).toBe(400);
    expect(res.body.error.details[0].field).toBe('bio');
  });

  test('nyilvános profil e-mail cím nélkül, receptszámmal', async () => {
    const res = await request(app).get('/api/users/4');

    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({ id: 4, username: 'nagyeszter', recipeCount: 3 });
    expect(res.body.data.email).toBeUndefined();
  });

  test('nem létező felhasználó: 404', async () => {
    expect((await request(app).get('/api/users/999')).status).toBe(404);
  });

  test('profil módosítás bejelentkezés nélkül: 401', async () => {
    const { agent } = await newBrowser();
    expect((await agent.put('/api/users/me').send({ bio: 'x' })).status).toBe(401);
  });
});

describe('Jelszócsere', () => {
  test('rossz jelenlegi jelszóval 400', async () => {
    const { agent } = await loggedInBrowser('eszter@example.com');
    const res = await agent.put('/api/users/me/password')
      .send({ currentPassword: 'Rossz1234', newPassword: 'UjJelszo456' });

    expect(res.status).toBe(400);
    expect(res.body.error.details[0].field).toBe('currentPassword');
  });

  test('sikeres csere: az új jelszó működik, a régi nem, az aktuális munkamenet megmarad', async () => {
    const otherDevice = await loggedInBrowser('eszter@example.com');
    const { agent } = await loggedInBrowser('eszter@example.com');

    const res = await agent.put('/api/users/me/password')
      .send({ currentPassword: PASSWORD, newPassword: 'UjJelszo456' });
    expect(res.status).toBe(204);

    expect((await agent.get('/api/auth/me')).status).toBe(200); // az aktuális munkamenet marad
    expect((await otherDevice.agent.get('/api/auth/me')).body.data).toBeNull();

    const fresh = await newBrowser();
    const oldLogin = await fresh.agent.post('/api/auth/login').send({ email: 'eszter@example.com', password: PASSWORD });
    const newLogin = await fresh.agent.post('/api/auth/login').send({ email: 'eszter@example.com', password: 'UjJelszo456' });
    expect(oldLogin.status).toBe(401);
    expect(newLogin.status).toBe(200);
  });
});

describe('Végponttól végpontig: recept bejelentkezéssel', () => {
  test('bejelentkezett felhasználó receptet hoz létre, más nem törölheti, ő igen', async () => {
    const anna = await loggedInBrowser('anna@example.com');
    const peter = await loggedInBrowser('peter@example.com');

    const created = await anna.agent.post('/api/recipes').send({
      title: 'Teszt pogácsa',
      description: 'Egyszerű tepertős pogácsa a teszthez.',
      categoryId: 6,
      prepTimeMinutes: 30,
      cookTimeMinutes: 25,
      servings: 20,
      difficulty: 'medium',
      steps: ['Összegyúrjuk.', 'Kiszaggatjuk és megsütjük.'],
      ingredients: [{ name: 'liszt', quantity: 500, unit: 'g' }],
    });
    expect(created.status).toBe(201);
    expect(created.body.data.author.id).toBe(2);

    const id = created.body.data.id;
    expect((await peter.agent.delete(`/api/recipes/${id}`)).status).toBe(403);
    expect((await anna.agent.delete(`/api/recipes/${id}`)).status).toBe(204);
  });
});
