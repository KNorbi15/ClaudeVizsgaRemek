// 7. szakasz: alapanyagkereső, adagkalkulátor, bevásárlólista.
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

describe('Alapanyagkereső: GET /api/recipes/by-ingredients', () => {
  test('a legtöbb egyező hozzávalójú recept elöl, a hiányzók listájával', async () => {
    // vöröshagyma (1), paradicsom (9), zöldpaprika (8), napraforgóolaj (14)
    const res = await request(app).get('/api/recipes/by-ingredients?ids=1,9,8,14');

    expect(res.status).toBe(200);
    const first = res.body.data[0];
    expect(first.title).toBe('Lecsó kolbásszal');
    expect(first.match).toEqual({
      matched: 4,
      total: 7,
      missing: ['kolbász', 'pirospaprika-őrlemény', 'só'],
    });
    expect(res.body.data[1].title).toBe('Paprikás csirke');
  });

  test('csak olyan receptet ad, amiben legalább egy megadott alapanyag szerepel', async () => {
    const res = await request(app).get('/api/recipes/by-ingredients?ids=28'); // banán

    expect(res.body.data.map((r) => r.title)).toEqual(['Banánkenyér']);
  });

  test('nincs találat: üres lista', async () => {
    const res = await request(app).get('/api/recipes/by-ingredients?ids=34'); // csiperke, egyik receptben sincs

    expect(res.body.data).toEqual([]);
  });

  test('hibás paraméter: 400', async () => {
    expect((await request(app).get('/api/recipes/by-ingredients')).status).toBe(400);
    expect((await request(app).get('/api/recipes/by-ingredients?ids=1,abc')).status).toBe(400);
    expect((await request(app).get('/api/recipes/by-ingredients?ids=1;DROP TABLE recipes')).status).toBe(400);
  });
});

describe('Adagkalkulátor: GET /api/recipes/:id?servings=', () => {
  test('a Gulyásleves 6 helyett 3 adagra: minden mennyiség a fele', async () => {
    const res = await request(app).get('/api/recipes/1?servings=3');

    expect(res.body.data.servings).toBe(6);
    expect(res.body.data.scaledServings).toBe(3);
    const byName = Object.fromEntries(res.body.data.ingredients.map((i) => [i.name, i.quantity]));
    expect(byName['marhalábszár']).toBe(300);
    expect(byName['vöröshagyma']).toBe(1);
    expect(byName['só']).toBeNull();
  });

  test('érvénytelen adagszám: 400', async () => {
    expect((await request(app).get('/api/recipes/1?servings=0')).status).toBe(400);
    expect((await request(app).get('/api/recipes/1?servings=51')).status).toBe(400);
  });
});

describe('Bevásárlólista', () => {
  test('vendég nem éri el (401)', async () => {
    expect((await request(app).get('/api/shopping-list')).status).toBe(401);
    expect((await request(app).post('/api/shopping-list/items').set(asGuest()).send({ name: 'x' })).status).toBe(401);
  });

  test('mindenki a saját listáját látja, a kipipált tételek a végén', async () => {
    const peter = await request(app).get('/api/shopping-list').set(asUser(USERS.peter));
    expect(peter.status).toBe(200);
    expect(peter.body.data).toHaveLength(5);
    expect(peter.body.data.at(-1)).toMatchObject({ name: 'marhalábszár', quantity: 600, unit: 'g', isChecked: true });

    const anna = await request(app).get('/api/shopping-list').set(asUser(USERS.anna));
    expect(anna.body.data).toEqual([]);
  });

  test('recept hozzávalói a listára, átszámolt mennyiségekkel', async () => {
    const res = await request(app)
      .post('/api/shopping-list/from-recipe')
      .set(asUser(USERS.anna))
      .send({ recipeId: 4, servings: 8 }); // Palacsinta 4 → 8 adag

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(6);
    expect(res.body.data.find((i) => i.name === 'liszt')).toMatchObject({ quantity: 500, unit: 'g', isChecked: false });
  });

  test('második recept: az azonos nevű és mértékegységű tételek összeadódnak', async () => {
    // Banánkenyér: 200 g liszt, 1 db tojás – a listán már van 500 g liszt és 4 db tojás
    const res = await request(app).post('/api/shopping-list/from-recipe').set(asUser(USERS.anna)).send({ recipeId: 8 });

    const items = res.body.data;
    expect(items.find((i) => i.name === 'liszt').quantity).toBe(700);
    expect(items.find((i) => i.name === 'tojás').quantity).toBe(5);
    expect(items.filter((i) => i.name === 'liszt')).toHaveLength(1);
    expect(items.find((i) => i.name === 'banán').quantity).toBe(3);
  });

  test('saját tétel felvétele, kipipálás, a kipipált a lista végére kerül', async () => {
    const added = await request(app)
      .post('/api/shopping-list/items')
      .set(asUser(USERS.anna))
      .send({ name: 'nutella', quantity: 1, unit: 'üveg' });
    expect(added.status).toBe(201);
    expect(added.body.data.find((i) => i.name === 'nutella')).toMatchObject({ quantity: 1, unit: 'üveg' });

    const firstItem = added.body.data[0];
    const checked = await request(app).patch(`/api/shopping-list/items/${firstItem.id}`).set(asUser(USERS.anna)).send({ isChecked: true });
    expect(checked.status).toBe(200);
    expect(checked.body.data.at(-1)).toMatchObject({ id: firstItem.id, isChecked: true });
  });

  test('más felhasználó tételét nem lehet módosítani vagy törölni (404)', async () => {
    // az 1-es tétel Péteré
    expect((await request(app).patch('/api/shopping-list/items/1').set(asUser(USERS.anna)).send({ isChecked: false })).status).toBe(404);
    expect((await request(app).delete('/api/shopping-list/items/1').set(asUser(USERS.anna))).status).toBe(404);
  });

  test('kipipált tételek törlése', async () => {
    const res = await request(app).delete('/api/shopping-list/items/checked').set(asUser(USERS.anna));

    expect(res.status).toBe(200);
    expect(res.body.data.every((i) => !i.isChecked)).toBe(true);
    // Péter kipipált tétele megmaradt
    const peter = await request(app).get('/api/shopping-list').set(asUser(USERS.peter));
    expect(peter.body.data).toHaveLength(5);
  });

  test('tétel törlése és nem létező tétel', async () => {
    const list = await request(app).get('/api/shopping-list').set(asUser(USERS.anna));
    const itemId = list.body.data[0].id;

    expect((await request(app).delete(`/api/shopping-list/items/${itemId}`).set(asUser(USERS.anna))).status).toBe(204);
    expect((await request(app).delete(`/api/shopping-list/items/${itemId}`).set(asUser(USERS.anna))).status).toBe(404);
  });

  test('hibás adatok: 400, nem létező recept: 404', async () => {
    expect((await request(app).post('/api/shopping-list/items').set(asUser(USERS.anna)).send({ name: '' })).status).toBe(400);
    expect((await request(app).post('/api/shopping-list/items').set(asUser(USERS.anna)).send({ name: 'tej', quantity: -1 })).status).toBe(400);
    expect((await request(app).post('/api/shopping-list/from-recipe').set(asUser(USERS.anna)).send({ recipeId: 'x' })).status).toBe(400);
    expect((await request(app).post('/api/shopping-list/from-recipe').set(asUser(USERS.anna)).send({ recipeId: 999 })).status).toBe(404);
  });
});
