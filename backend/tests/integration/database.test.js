// Adatbázis-integrációs tesztek: valódi MySQL/MariaDB adatbázison ellenőrzik
// a séma szabályait (kulcsok, egyediség, CHECK, ON DELETE).
// Futtatás: npm run test:db (a recipehub_test adatbázist magától létrehozza).
// Minden teszt tranzakcióban fut, a végén visszagörgetjük (ROLLBACK),
// így az adatbázis tartalma nem változik.
const bcrypt = require('bcrypt');
const { pool, ping, checkDatabase } = require('../../src/db');
const { resetDatabase } = require('../../scripts/db-setup');

let conn;

beforeAll(async () => {
  await resetDatabase();
});

beforeEach(async () => {
  conn = await pool.getConnection();
  await conn.beginTransaction();
});

afterEach(async () => {
  await conn.rollback();
  conn.release();
});

afterAll(async () => {
  await pool.end();
});

async function count(sql, params = []) {
  const [rows] = await conn.query(sql, params);
  return Object.values(rows[0])[0];
}

describe('Séma', () => {
  test('mind a 8 tábla létezik', async () => {
    const [rows] = await conn.query(
      'SELECT table_name AS name FROM information_schema.tables WHERE table_schema = DATABASE()'
    );
    const names = rows.map((r) => r.name).sort();
    expect(names).toEqual([
      'categories', 'favorites', 'ingredients', 'recipe_ingredients',
      'recipes', 'reviews', 'shopping_items', 'users',
    ]);
  });

  test('a tesztadatok betöltődtek', async () => {
    expect(await count('SELECT COUNT(*) FROM users')).toBe(4);
    expect(await count('SELECT COUNT(*) FROM recipes')).toBe(8);
  });
});

describe('Egyediségi szabályok', () => {
  test('egy felhasználónak egy receptről egy véleménye lehet', async () => {
    // Szabó Péter (3) már értékelte a Gulyáslevest (1)
    await expect(
      conn.query('INSERT INTO reviews (user_id, recipe_id, score) VALUES (3, 1, 2)')
    ).rejects.toMatchObject({ code: 'ER_DUP_ENTRY' });
  });

  test('egy receptet csak egyszer lehet a kedvencek közé menteni', async () => {
    await expect(
      conn.query('INSERT INTO favorites (user_id, recipe_id) VALUES (3, 1)')
    ).rejects.toMatchObject({ code: 'ER_DUP_ENTRY' });
  });

  test('az e-mail cím egyedi', async () => {
    await expect(
      conn.query(
        "INSERT INTO users (username, email, password_hash) VALUES ('masik', 'anna@example.com', ?)",
        ['x'.repeat(60)]
      )
    ).rejects.toMatchObject({ code: 'ER_DUP_ENTRY' });
  });
});

describe('CHECK szabályok', () => {
  test('az értékelés csak 1 és 5 közötti lehet', async () => {
    await expect(
      conn.query('INSERT INTO reviews (user_id, recipe_id, score) VALUES (1, 7, 6)')
    ).rejects.toThrow(/chk_reviews_score/);
  });

  test('csak hozzászólás is menthető: ilyenkor a score NULL', async () => {
    await conn.query("INSERT INTO reviews (user_id, recipe_id, body) VALUES (1, 7, 'Finom!')");
    expect(await count('SELECT COUNT(*) FROM reviews WHERE user_id = 1 AND recipe_id = 7 AND score IS NULL')).toBe(1);
  });

  test('a mennyiség nem lehet nulla vagy negatív', async () => {
    await expect(
      conn.query('INSERT INTO recipe_ingredients (recipe_id, ingredient_id, quantity) VALUES (7, 34, -1)')
    ).rejects.toThrow(/chk_ri_quantity/);
  });
});

describe('Idegen kulcsok és ON DELETE szabályok', () => {
  test('nem létező felhasználóhoz nem lehet receptet rögzíteni', async () => {
    await expect(
      conn.query(
        "INSERT INTO recipes (user_id, category_id, title, description, instructions) VALUES (999, 1, 'x', 'x', 'x')"
      )
    ).rejects.toMatchObject({ code: 'ER_NO_REFERENCED_ROW_2' });
  });

  test('recept törlésekor a hozzávalói, véleményei és kedvencei is törlődnek (CASCADE)', async () => {
    await conn.query('DELETE FROM recipes WHERE id = 1');

    expect(await count('SELECT COUNT(*) FROM recipe_ingredients WHERE recipe_id = 1')).toBe(0);
    expect(await count('SELECT COUNT(*) FROM reviews WHERE recipe_id = 1')).toBe(0);
    expect(await count('SELECT COUNT(*) FROM favorites WHERE recipe_id = 1')).toBe(0);
  });

  test('felhasználó törlésekor a receptjei, véleményei és bevásárlólistája is törlődnek (CASCADE)', async () => {
    await conn.query('DELETE FROM users WHERE id = 3');

    expect(await count('SELECT COUNT(*) FROM recipes WHERE user_id = 3')).toBe(0);
    expect(await count('SELECT COUNT(*) FROM reviews WHERE user_id = 3')).toBe(0);
    expect(await count('SELECT COUNT(*) FROM shopping_items WHERE user_id = 3')).toBe(0);
  });

  test('használatban lévő kategória nem törölhető (RESTRICT)', async () => {
    await expect(conn.query('DELETE FROM categories WHERE id = 1')).rejects.toMatchObject({
      code: 'ER_ROW_IS_REFERENCED_2',
    });
  });

  test('receptben használt alapanyag nem törölhető (RESTRICT)', async () => {
    // a vöröshagyma (1) több receptben is szerepel
    await expect(conn.query('DELETE FROM ingredients WHERE id = 1')).rejects.toMatchObject({
      code: 'ER_ROW_IS_REFERENCED_2',
    });
  });
});

describe('Jelszavak', () => {
  test('a jelszavak bcrypt hash-ként vannak tárolva, nem sima szövegként', async () => {
    const [rows] = await conn.query('SELECT password_hash FROM users');
    for (const { password_hash: hash } of rows) {
      expect(hash).toMatch(/^\$2[aby]\$10\$/);
      expect(await bcrypt.compare('Jelszo123!', hash)).toBe(true);
    }
  });
});

describe('Indulási ellenőrzés (checkDatabase)', () => {
  test('rendben lévő adatbázisnál nincs figyelmeztetés, a ping sikeres', async () => {
    expect(await ping()).toBe(true);
    expect(await checkDatabase()).toBeNull();
  });

  test('hiányzó táblánál megnevezi a táblát és a javítás parancsát', async () => {
    // A táblát átnevezzük, majd visszanevezzük (ez nem tranzakcióban fut, ezért a pool-on).
    await pool.query('RENAME TABLE reviews TO reviews_ideiglenes');
    try {
      const warning = await checkDatabase();
      expect(warning).toContain('reviews');
      expect(warning).toContain('npm run db:reset');
    } finally {
      await pool.query('RENAME TABLE reviews_ideiglenes TO reviews');
    }
  });
});
