// /api/shopping-list – a bejelentkezett felhasználó bevásárlólistája.
// Minden felhasználónak egy listája van: a shopping_items tábla azon sorai, ahol user_id = ő.
// Más felhasználó tételeit senki nem látja és nem módosíthatja (minden lekérdezésben ott a user_id).
const express = require('express');
const router = express.Router();

const { pool } = require('../db');
const { hiba, adagSzamolas, kerekites } = require('../segedek');
const { csakBejelentkezve } = require('../middleware/jogosultsag');
const { hozzavalok } = require('../receptAdatok');
const { receptbolValidation, ujTetelValidation, tetelModositasValidation, tetelIdValidation } = require('../validation/bevasarlolista');

router.use(csakBejelentkezve);

// A felhasználó összes tétele: a még meg nem vett elöl, a kipipáltak a lista végén.
async function listaTetelei(userId) {
  const [sorok] = await pool.query(
    'SELECT id, name, quantity, unit, is_checked FROM shopping_items WHERE user_id = ? ORDER BY is_checked, id',
    [userId]
  );
  return sorok.map((sor) => ({
    id: sor.id,
    name: sor.name,
    quantity: sor.quantity,
    unit: sor.unit,
    isChecked: Boolean(sor.is_checked),
  }));
}

// Middleware (mint a suliban a findItem): megkeresi a tételt, de CSAK a saját tételek közül.
// Más tételére is 404-et adunk (nem 403-at), így azt sem árulja el, hogy az a tétel létezik.
async function keresTetel(req, res, next) {
  const [sorok] = await pool.query('SELECT * FROM shopping_items WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
  if (sorok.length === 0) {
    return hiba(res, 404, 'ITEM_NOT_FOUND', 'A tétel nem található.');
  }
  req.tetel = sorok[0];
  next();
}

// GET /api/shopping-list
router.get('/', async (req, res) => {
  res.json({ success: true, data: await listaTetelei(req.user.id) });
});

// POST /api/shopping-list/items  { "name": "kenyér", "quantity": 1, "unit": "db" } – saját tétel
router.post('/items', ujTetelValidation, async (req, res) => {
  const { name, quantity, unit } = req.body;
  await pool.query('INSERT INTO shopping_items (user_id, name, quantity, unit) VALUES (?, ?, ?, ?)', [
    req.user.id,
    name,
    quantity ?? null,
    unit || null,
  ]);
  res.status(201).json({ success: true, data: await listaTetelei(req.user.id) });
});

// POST /api/shopping-list/from-recipe  { "recipeId": 1, "servings": 4 }
// Egy recept hozzávalói az adagszám szerint átszámolva kerülnek a listára.
// Ha már van ilyen nevű, még meg nem vett tétel ugyanazzal a mértékegységgel, a mennyiség összeadódik.
router.post('/from-recipe', receptbolValidation, async (req, res) => {
  const { recipeId, servings } = req.body;
  const [receptek] = await pool.query('SELECT servings FROM recipes WHERE id = ?', [recipeId]);
  if (receptek.length === 0) {
    return hiba(res, 404, 'RECIPE_NOT_FOUND', 'A recept nem található.');
  }
  const eredetiAdag = receptek[0].servings;
  const celAdag = servings || eredetiAdag;

  for (const h of await hozzavalok(recipeId)) {
    const mennyiseg = adagSzamolas(h.quantity, eredetiAdag, celAdag);
    // <=> : olyan egyenlőség, ami NULL-ra is működik (NULL <=> NULL igaz)
    const [meglevok] = await pool.query(
      'SELECT id, quantity FROM shopping_items WHERE user_id = ? AND name = ? AND unit <=> ? AND is_checked = FALSE LIMIT 1',
      [req.user.id, h.name, h.unit]
    );
    const meglevo = meglevok[0];
    if (!meglevo) {
      await pool.query('INSERT INTO shopping_items (user_id, name, quantity, unit) VALUES (?, ?, ?, ?)', [
        req.user.id,
        h.name,
        mennyiseg,
        h.unit,
      ]);
    } else if (meglevo.quantity !== null && mennyiseg !== null) {
      await pool.query('UPDATE shopping_items SET quantity = ? WHERE id = ?', [kerekites(meglevo.quantity + mennyiseg), meglevo.id]);
    }
  }
  res.json({ success: true, data: await listaTetelei(req.user.id) });
});

// DELETE /api/shopping-list/items/checked – a kipipált tételek törlése
// (a /items/:id előtt kell lennie, különben a "checked" szöveget azonosítónak venné)
router.delete('/items/checked', async (req, res) => {
  await pool.query('DELETE FROM shopping_items WHERE user_id = ? AND is_checked = TRUE', [req.user.id]);
  res.json({ success: true, data: await listaTetelei(req.user.id) });
});

// PATCH /api/shopping-list/items/12  { "isChecked": true } – kipipálás vagy módosítás.
// Csak a megadott mezők módosulnak, a többi marad a régi.
router.patch('/items/:id', tetelModositasValidation, keresTetel, async (req, res) => {
  const regi = req.tetel;
  const { isChecked, name, quantity, unit } = req.body;
  await pool.query('UPDATE shopping_items SET is_checked = ?, name = ?, quantity = ?, unit = ? WHERE id = ?', [
    isChecked !== undefined ? isChecked : regi.is_checked,
    name !== undefined ? name : regi.name,
    quantity !== undefined ? quantity : regi.quantity,
    unit !== undefined ? unit : regi.unit,
    regi.id,
  ]);
  res.json({ success: true, data: await listaTetelei(req.user.id) });
});

// DELETE /api/shopping-list/items/12
router.delete('/items/:id', tetelIdValidation, keresTetel, async (req, res) => {
  await pool.query('DELETE FROM shopping_items WHERE id = ?', [req.tetel.id]);
  res.status(204).end();
});

module.exports = router;
