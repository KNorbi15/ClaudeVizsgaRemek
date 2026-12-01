// Adatbázis-integrációs tesztek: valódi MySQL/MariaDB adatbázison ellenőrzik
// a séma szabályait (kulcsok, egyediség, CHECK, ON DELETE).
// Futtatás: npm run test:db (a recipehub_test adatbázist magától létrehozza).
// Minden teszt tranzakcióban fut, a végén visszagörgetjük (ROLLBACK),
// így az adatbázis tartalma nem változik.
const bcrypt = require('bcrypt');
const { pool, ping, checkDatabase } = require('../../src/config/db');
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
  test('mind a 11 tábla létezik', async () => {
    const [rows] = await conn.query(
      'SELECT table_name AS name FROM information_schema.tables WHERE table_schema = DATABASE()'
    );
    const names = rows.map((r) => r.name).sort();
    expect(names).toEqual([
      'categories', 'comments', 'favorites', 'ingredients', 'ratings', 'recipe_ingredients',
      'recipes', 'sessions', 'shopping_list_items', 'shopping_lists', 'users',
    ]);
  });

  test('a tesztadatok betöltődtek', async () => {
    expect(await count('SELECT COUNT(*) FROM users')).toBe(4);
    expect(await count('SELECT COUNT(*) FROM recipes')).toBe(8);
  });
});

describe('Egyediségi szabályok', () => {
  test('egy felhasználó egy receptet csak egyszer értékelhet', async () => {
    // Szabó Péter (3) már értékelte a Gulyáslevest (1)
    await expect(
      conn.query('INSERT INTO ratings (user_id, recipe_id, score) VALUES (3, 1, 2)')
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
      conn.query('INSERT INTO ratings (user_id, recipe_id, score) VALUES (1, 7, 6)')
    ).rejects.toThrow(/chk_ratings_score/);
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

  test('recept törlésekor a hozzávalói, értékelései, kommentjei és kedvencei is törlődnek (CASCADE)', async () => {
    await conn.query('DELETE FROM recipes WHERE id = 1');

    expect(await count('SELECT COUNT(*) FROM recipe_ingredients WHERE recipe_id = 1')).toBe(0);
    expect(await count('SELECT COUNT(*) FROM ratings WHERE recipe_id = 1')).toBe(0);
    expect(await count('SELECT COUNT(*) FROM comments WHERE recipe_id = 1')).toBe(0);
    expect(await count('SELECT COUNT(*) FROM favorites WHERE recipe_id = 1')).toBe(0);
  });

  test('használatban lévő kategória nem törölhető (RESTRICT)', async () => {
    await expect(conn.query('DELETE FROM categories WHERE id = 1')).rejects.toMatchObject({
      code: 'ER_ROW_IS_REFERENCED_2',
    });
  });

  test('alapanyag törlésekor a bevásárlólista tétele megmarad, csak a hivatkozás nullázódik (SET NULL)', async () => {
    const [result] = await conn.query(
      "INSERT INTO shopping_list_items (shopping_list_id, ingredient_id, name) VALUES (1, 34, 'csiperkegomba')"
    );
    await conn.query('DELETE FROM ingredients WHERE id = 34');

    const [rows] = await conn.query('SELECT ingredient_id, name FROM shopping_list_items WHERE id = ?', [
      result.insertId,
    ]);
    expect(rows[0]).toEqual({ ingredient_id: null, name: 'csiperkegomba' });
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
    await pool.query('RENAME TABLE comments TO comments_ideiglenes');
    try {
      const warning = await checkDatabase();
      expect(warning).toContain('comments');
      expect(warning).toContain('npm run db:reset');
    } finally {
      await pool.query('RENAME TABLE comments_ideiglenes TO comments');
    }
  });
});
