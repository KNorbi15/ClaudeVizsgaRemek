// 7. szakasz: alapanyagkereső, adagkalkulátor, bevásárlólista.
jest.mock('../../src/middleware/currentUser', () => require('../helpers/auth').mockCurrentUser);

const request = require('supertest');
const app = require('../../src/app');
const { pool } = require('../../src/config/db');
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

describe('Bevásárlólisták', () => {
  let listId;

  test('vendég nem éri el (401)', async () => {
    expect((await request(app).get('/api/shopping-lists')).status).toBe(401);
    expect((await request(app).post('/api/shopping-lists').set(asGuest()).send({ name: 'x' })).status).toBe(401);
  });

  test('saját listák tételszámmal', async () => {
    const res = await request(app).get('/api/shopping-lists').set(asUser(USERS.peter));

    expect(res.body.data).toEqual([
      expect.objectContaining({ id: 1, name: 'Gulyásleves hétvégére', itemCount: 5, checkedCount: 1 }),
    ]);
  });

  test('receptből új lista, átszámolt mennyiségekkel (201)', async () => {
    const res = await request(app)
      .post('/api/shopping-lists/from-recipe')
      .set(asUser(USERS.anna))
      .send({ recipeId: 4, servings: 8 }); // Palacsinta 4 → 8 adag

    expect(res.status).toBe(201);
    expect(res.body.data.name).toBe('Palacsinta (8 adag)');
    const flour = res.body.data.items.find((i) => i.name === 'liszt');
    expect(flour).toMatchObject({ quantity: 500, unit: 'g', isChecked: false });
    expect(res.body.data.items).toHaveLength(6);
    listId = res.body.data.id;
  });

  test('második recept hozzáadása meglévő listához: az azonos tételek összeadódnak (200)', async () => {
    // Banánkenyér: 200 g liszt, 1 db tojás – a palacsintás listán már van 500 g liszt és 4 db tojás
    const res = await request(app)
      .post('/api/shopping-lists/from-recipe')
      .set(asUser(USERS.anna))
      .send({ recipeId: 8, listId });

    expect(res.status).toBe(200);
    const items = res.body.data.items;
    expect(items.find((i) => i.name === 'liszt').quantity).toBe(700);
    expect(items.find((i) => i.name === 'tojás').quantity).toBe(5);
    expect(items.filter((i) => i.name === 'liszt')).toHaveLength(1);
    expect(items.find((i) => i.name === 'banán').quantity).toBe(3);
  });

  test('más felhasználó listája nem látható és nem bővíthető (404)', async () => {
    expect((await request(app).get(`/api/shopping-lists/${listId}`).set(asUser(USERS.peter))).status).toBe(404);
    expect((await request(app).post('/api/shopping-lists/from-recipe').set(asUser(USERS.peter)).send({ recipeId: 1, listId })).status).toBe(404);
    expect((await request(app).delete(`/api/shopping-lists/${listId}`).set(asUser(USERS.peter))).status).toBe(404);
  });

  test('saját tétel felvétele, kipipálás, a kipipált a lista végére kerül', async () => {
    const added = await request(app)
      .post(`/api/shopping-lists/${listId}/items`)
      .set(asUser(USERS.anna))
      .send({ name: 'nutella', quantity: 1, unit: 'üveg' });
    expect(added.status).toBe(201);
    const nutella = added.body.data.items.find((i) => i.name === 'nutella');
    expect(nutella.ingredientId).toBeNull();

    const firstItem = added.body.data.items[0];
    const checked = await request(app)
      .patch(`/api/shopping-lists/${listId}/items/${firstItem.id}`)
      .set(asUser(USERS.anna))
      .send({ isChecked: true });
    expect(checked.status).toBe(200);
    expect(checked.body.data.items.at(-1)).toMatchObject({ id: firstItem.id, isChecked: true });
  });

  test('kipipált tételek törlése', async () => {
    const res = await request(app).delete(`/api/shopping-lists/${listId}/items/checked`).set(asUser(USERS.anna));

    expect(res.status).toBe(200);
    expect(res.body.data.items.every((i) => !i.isChecked)).toBe(true);
  });

  test('tétel törlése és nem létező tétel', async () => {
    const list = await request(app).get(`/api/shopping-lists/${listId}`).set(asUser(USERS.anna));
    const itemId = list.body.data.items[0].id;

    expect((await request(app).delete(`/api/shopping-lists/${listId}/items/${itemId}`).set(asUser(USERS.anna))).status).toBe(204);
    expect((await request(app).delete(`/api/shopping-lists/${listId}/items/${itemId}`).set(asUser(USERS.anna))).status).toBe(404);
    // Másik lista tételét nem lehet ezen a listán keresztül módosítani
    expect((await request(app).patch(`/api/shopping-lists/${listId}/items/1`).set(asUser(USERS.anna)).send({ isChecked: true })).status).toBe(404);
  });

  test('üres lista létrehozása, átnevezés, törlés', async () => {
    const created = await request(app).post('/api/shopping-lists').set(asUser(USERS.anna)).send({ name: 'Heti nagybevásárlás' });
    expect(created.status).toBe(201);
    expect(created.body.data.items).toEqual([]);

    const id = created.body.data.id;
    const renamed = await request(app).patch(`/api/shopping-lists/${id}`).set(asUser(USERS.anna)).send({ name: 'Hétvégi bevásárlás' });
    expect(renamed.body.data.name).toBe('Hétvégi bevásárlás');

    expect((await request(app).delete(`/api/shopping-lists/${id}`).set(asUser(USERS.anna))).status).toBe(204);
    expect((await request(app).get(`/api/shopping-lists/${id}`).set(asUser(USERS.anna))).status).toBe(404);
  });

  test('hibás adatok: 400', async () => {
    expect((await request(app).post('/api/shopping-lists').set(asUser(USERS.anna)).send({ name: '' })).status).toBe(400);
    expect((await request(app).post('/api/shopping-lists/from-recipe').set(asUser(USERS.anna)).send({ recipeId: 'x' })).status).toBe(400);
    expect((await request(app).post('/api/shopping-lists/from-recipe').set(asUser(USERS.anna)).send({ recipeId: 999 })).status).toBe(404);
  });
});
