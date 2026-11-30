// A receptkezelő REST API tesztjei valódi (teszt)adatbázison.
jest.mock('../../src/middleware/currentUser', () => require('../helpers/auth').mockCurrentUser);

const request = require('supertest');
const app = require('../../src/app');
const { pool } = require('../../src/config/db');
const { resetDatabase } = require('../../scripts/db-setup');
const { USERS, asUser, asGuest } = require('../helpers/auth');

const validRecipe = () => ({
  title: 'Rántott gomba',
  description: 'Ropogós rántott csiperkegomba tartármártással.',
  categoryId: 2,
  prepTimeMinutes: 15,
  cookTimeMinutes: 20,
  servings: 2,
  difficulty: 'easy',
  imageUrl: null,
  steps: ['A gombát megtisztítjuk.', 'Lisztbe, tojásba, zsemlemorzsába forgatjuk.', 'Bő olajban kisütjük.'],
  ingredients: [
    { name: 'Csiperkegomba', quantity: 500, unit: 'g' },
    { name: 'tojás', quantity: 2, unit: 'db' },
    { name: 'zsemlemorzsa', quantity: 100, unit: 'g' },
    { name: 'só', quantity: null, unit: null, note: 'ízlés szerint' },
  ],
});

beforeAll(async () => {
  await resetDatabase();
});

afterAll(async () => {
  await pool.end();
});

describe('GET /api/recipes – listázás', () => {
  test('alapból a legújabb recepteket adja lapozási adatokkal', async () => {
    const res = await request(app).get('/api/recipes');

    expect(res.status).toBe(200);
    expect(res.body.data.items).toHaveLength(8);
    expect(res.body.data.items[0].title).toBe('Banánkenyér');
    expect(res.body.data.pagination).toEqual({ page: 1, limit: 12, totalItems: 8, totalPages: 1 });
  });

  test('a listaelem tartalmazza a szerzőt, kategóriát és az értékelést', async () => {
    const res = await request(app).get('/api/recipes?sort=title');
    const goulash = res.body.data.items.find((r) => r.id === 1);

    expect(goulash).toMatchObject({
      title: 'Gulyásleves',
      totalTimeMinutes: 145,
      category: { id: 1, name: 'Leves', slug: 'leves' },
      author: { id: 2, username: 'kovacsanna' },
      rating: { average: 4.7, count: 3 },
      favoriteCount: 2,
    });
    expect(Array.isArray(goulash.steps)).toBe(true);
  });

  test('lapozás: limit és page', async () => {
    const res = await request(app).get('/api/recipes?limit=3&page=3');

    expect(res.body.data.items).toHaveLength(2);
    expect(res.body.data.pagination).toEqual({ page: 3, limit: 3, totalItems: 8, totalPages: 3 });
  });

  test('keresés a címben és leírásban (kis- és nagybetű nem számít)', async () => {
    const res = await request(app).get('/api/recipes').query({ q: 'PAPRIKA' });
    const titles = res.body.data.items.map((r) => r.title).sort();

    expect(titles).toEqual(['Görög saláta', 'Lecsó kolbásszal', 'Paprikás csirke']);
  });

  test('a % karakter nem joker a keresésben', async () => {
    const res = await request(app).get('/api/recipes').query({ q: '%' });

    expect(res.body.data.items).toHaveLength(0);
  });

  test('szűrés kategóriára és maximális időre', async () => {
    const byCategory = await request(app).get('/api/recipes?category=6');
    expect(byCategory.body.data.items.map((r) => r.title).sort()).toEqual(['Banánkenyér', 'Palacsinta']);

    const quick = await request(app).get('/api/recipes?maxTime=30');
    expect(quick.body.data.items.every((r) => r.totalTimeMinutes <= 30)).toBe(true);
    expect(quick.body.data.items).toHaveLength(2);
  });

  test('szűrés nehézségre és szerzőre', async () => {
    const res = await request(app).get('/api/recipes?difficulty=medium&author=2');

    expect(res.body.data.items.map((r) => r.title)).toEqual(['Gulyásleves']);
  });

  test('rendezés értékelés szerint: a legjobb elöl, az értékelés nélküliek a végén', async () => {
    const res = await request(app).get('/api/recipes?sort=rating');
    const items = res.body.data.items;

    expect(items[0].title).toBe('Banánkenyér');
    expect(items.at(-1).rating.average).toBeNull();
  });

  test('rendezés idő szerint növekvően', async () => {
    const res = await request(app).get('/api/recipes?sort=time');
    const times = res.body.data.items.map((r) => r.totalTimeMinutes);

    expect(times).toEqual([...times].sort((a, b) => a - b));
  });

  test('hibás lekérdezési paraméterekre 400-at ad mezőnkénti hibával', async () => {
    const res = await request(app).get('/api/recipes?page=0&limit=500&sort=drop&difficulty=x');

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.details.map((d) => d.field).sort()).toEqual(['difficulty', 'limit', 'page', 'sort']);
  });
});

describe('GET /api/recipes/:id – részletek', () => {
  test('a receptet a hozzávalókkal együtt adja vissza', async () => {
    const res = await request(app).get('/api/recipes/1');

    expect(res.status).toBe(200);
    expect(res.body.data.title).toBe('Gulyásleves');
    expect(res.body.data.steps).toHaveLength(5);
    expect(res.body.data.ingredients).toHaveLength(10);
    expect(res.body.data.ingredients[0]).toEqual({
      id: 3, name: 'marhalábszár', quantity: 600, unit: 'g', note: 'kockára vágva',
    });
  });

  test('nem létező receptre 404', async () => {
    const res = await request(app).get('/api/recipes/9999');

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('RECIPE_NOT_FOUND');
  });

  test('érvénytelen azonosítóra 400 (SQL injection kísérlet is)', async () => {
    const res = await request(app).get('/api/recipes/1%20OR%201=1');

    expect(res.status).toBe(400);
  });
});

describe('POST /api/recipes – létrehozás', () => {
  test('bejelentkezés nélkül 401', async () => {
    const res = await request(app).post('/api/recipes').set(asGuest()).send(validRecipe());

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHENTICATED');
  });

  test('bejelentkezve létrehozza a receptet (201) a hozzávalókkal', async () => {
    const res = await request(app).post('/api/recipes').set(asUser(USERS.peter)).send(validRecipe());

    expect(res.status).toBe(201);
    expect(res.headers.location).toBe(`/api/recipes/${res.body.data.id}`);
    expect(res.body.data).toMatchObject({
      title: 'Rántott gomba',
      author: { id: 3 },
      category: { id: 2 },
      rating: { average: null, count: 0 },
    });
    // A meglévő alapanyagot (tojás, csiperkegomba) újrahasználja, az újat (zsemlemorzsa) felveszi.
    const names = res.body.data.ingredients.map((i) => i.name);
    expect(names).toEqual(['csiperkegomba', 'tojás', 'zsemlemorzsa', 'só']);
    expect(res.body.data.ingredients.find((i) => i.name === 'tojás').id).toBe(17);
  });

  test('a szerzőt nem lehet a kérés törzsében felülírni', async () => {
    const res = await request(app)
      .post('/api/recipes')
      .set(asUser(USERS.peter))
      .send({ ...validRecipe(), userId: 1, author: { id: 1 } });

    expect(res.status).toBe(201);
    expect(res.body.data.author.id).toBe(3);
  });

  test('hiányzó és hibás mezőkre 400 a hibák listájával', async () => {
    const res = await request(app)
      .post('/api/recipes')
      .set(asUser(USERS.peter))
      .send({ title: 'x', servings: 0, steps: [], ingredients: [{ name: 'a', quantity: -1 }] });

    expect(res.status).toBe(400);
    const fields = res.body.error.details.map((d) => d.field);
    expect(fields).toEqual(expect.arrayContaining([
      'title', 'description', 'categoryId', 'servings', 'difficulty', 'steps',
      'ingredients[0].name', 'ingredients[0].quantity',
    ]));
  });

  test('duplikált hozzávalóra 400', async () => {
    const recipe = validRecipe();
    recipe.ingredients.push({ name: 'TOJÁS', quantity: 1, unit: 'db' });

    const res = await request(app).post('/api/recipes').set(asUser(USERS.peter)).send(recipe);

    expect(res.status).toBe(400);
    expect(res.body.error.details[0].message).toMatch(/csak egyszer/);
  });

  test('kép: külső https cím és beépített receptkép elfogadott', async () => {
    for (const imageUrl of ['https://example.com/kep.jpg', '/assets/recipes/gulyasleves.jpg']) {
      const res = await request(app).post('/api/recipes').set(asUser(USERS.peter)).send({ ...validRecipe(), imageUrl });

      expect(res.status).toBe(201);
      expect(res.body.data.imageUrl).toBe(imageUrl);
    }
  });

  test('kép: veszélyes vagy hibás cím 400', async () => {
    for (const imageUrl of ['javascript:alert(1)', 'data:image/png;base64,AAAA', '/assets/recipes/../../backend/.env', '/etc/passwd', 'kep.jpg']) {
      const res = await request(app).post('/api/recipes').set(asUser(USERS.peter)).send({ ...validRecipe(), imageUrl });

      expect(res.status).toBe(400);
      expect(res.body.error.details[0].field).toBe('imageUrl');
    }
  });

  test('nem létező kategóriára 400', async () => {
    const res = await request(app)
      .post('/api/recipes')
      .set(asUser(USERS.peter))
      .send({ ...validRecipe(), categoryId: 999 });

    expect(res.status).toBe(400);
    expect(res.body.error.details[0].field).toBe('categoryId');
  });

  test('a HTML-t tartalmazó címet szövegként tárolja (a kiírásnál a frontend védekezik)', async () => {
    const title = '<script>alert(1)</script>';
    const res = await request(app).post('/api/recipes').set(asUser(USERS.eszter)).send({ ...validRecipe(), title });

    expect(res.status).toBe(201);
    expect(res.body.data.title).toBe(title);
    expect(res.headers['content-type']).toMatch(/application\/json/);
  });
});

describe('PUT /api/recipes/:id – módosítás', () => {
  test('a szerző módosíthatja a saját receptjét, a hozzávalók lecserélődnek', async () => {
    const updated = {
      ...validRecipe(),
      title: 'Gulyásleves csipetkével',
      servings: 8,
      ingredients: [{ name: 'marhalábszár', quantity: 800, unit: 'g' }, { name: 'liszt', quantity: 100, unit: 'g' }],
    };

    const res = await request(app).put('/api/recipes/1').set(asUser(USERS.anna)).send(updated);

    expect(res.status).toBe(200);
    expect(res.body.data.title).toBe('Gulyásleves csipetkével');
    expect(res.body.data.servings).toBe(8);
    expect(res.body.data.ingredients.map((i) => i.name)).toEqual(['marhalábszár', 'liszt']);
    // Az értékelések megmaradnak módosításkor.
    expect(res.body.data.rating.count).toBe(3);
  });

  test('más felhasználó receptjét nem lehet módosítani (403)', async () => {
    const res = await request(app).put('/api/recipes/1').set(asUser(USERS.peter)).send(validRecipe());

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
  });

  test('az admin bármely receptet módosíthatja', async () => {
    const res = await request(app)
      .put('/api/recipes/2')
      .set(asUser(USERS.admin))
      .send({ ...validRecipe(), title: 'Paprikás csirke (moderált)' });

    expect(res.status).toBe(200);
    expect(res.body.data.author.id).toBe(2); // a szerző nem változik
  });

  test('bejelentkezés nélkül 401, nem létező receptre 404', async () => {
    expect((await request(app).put('/api/recipes/1').set(asGuest()).send(validRecipe())).status).toBe(401);
    expect((await request(app).put('/api/recipes/9999').set(asUser(USERS.anna)).send(validRecipe())).status).toBe(404);
  });

  test('hibás adat esetén semmi sem változik', async () => {
    const before = await request(app).get('/api/recipes/3');
    await request(app).put('/api/recipes/3').set(asUser(USERS.eszter)).send({ ...validRecipe(), steps: [] });
    const after = await request(app).get('/api/recipes/3');

    expect(after.body.data).toEqual(before.body.data);
  });
});

describe('DELETE /api/recipes/:id – törlés', () => {
  test('más receptjét nem lehet törölni (403)', async () => {
    const res = await request(app).delete('/api/recipes/4').set(asUser(USERS.peter));

    expect(res.status).toBe(403);
  });

  test('a szerző törölheti a saját receptjét (204), utána 404', async () => {
    const res = await request(app).delete('/api/recipes/4').set(asUser(USERS.eszter));
    expect(res.status).toBe(204);
    expect(res.text).toBe('');

    expect((await request(app).get('/api/recipes/4')).status).toBe(404);
  });

  test('az admin bármely receptet törölheti', async () => {
    const res = await request(app).delete('/api/recipes/6').set(asUser(USERS.admin));

    expect(res.status).toBe(204);
  });

  test('bejelentkezés nélkül 401, nem létezőre 404', async () => {
    expect((await request(app).delete('/api/recipes/5').set(asGuest())).status).toBe(401);
    expect((await request(app).delete('/api/recipes/9999').set(asUser(USERS.admin))).status).toBe(404);
  });
});
