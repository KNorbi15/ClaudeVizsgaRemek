// /api/shopping-lists – bevásárlólisták. Minden lista privát: csak a saját listáit látja a felhasználó.
const express = require('express');
const router = express.Router();

const { pool } = require('../db');
const { hiba, adagSzamolas, kerekites } = require('../segedek');
const { csakBejelentkezve } = require('../middleware/jogosultsag');
const { hozzavalok } = require('../receptAdatok');
const { idValidation } = require('../validation/kozos');
const {
  ujListaValidation,
  receptbolValidation,
  atnevezesValidation,
  ujTetelValidation,
  tetelModositasValidation,
  tetelIdValidation,
} = require('../validation/listak');

router.use(csakBejelentkezve);

// Egy lista a tételeivel együtt (a kipipált tételek a lista végén).
async function listaTetelekkel(listaId) {
  const [[lista]] = await pool.query('SELECT id, name, created_at FROM shopping_lists WHERE id = ?', [listaId]);
  const [tetelek] = await pool.query(
    `SELECT id, ingredient_id, name, quantity, unit, is_checked
     FROM shopping_list_items
     WHERE shopping_list_id = ?
     ORDER BY is_checked ASC, sort_order ASC, id ASC`,
    [listaId]
  );
  return {
    id: lista.id,
    name: lista.name,
    createdAt: lista.created_at,
    items: tetelek.map((t) => ({
      id: t.id,
      ingredientId: t.ingredient_id,
      name: t.name,
      quantity: t.quantity,
      unit: t.unit,
      isChecked: Boolean(t.is_checked),
    })),
  };
}

// Middleware (mint a suliban a findItem): megkeresi a listát, de CSAK a bejelentkezett felhasználó listái közül.
// Más listájára is 404-et adunk (nem 403-at), így azt sem árulja el, hogy az a lista létezik.
async function keresLista(req, res, next) {
  const [sorok] = await pool.query('SELECT id FROM shopping_lists WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
  if (sorok.length === 0) {
    return hiba(res, 404, 'LIST_NOT_FOUND', 'A bevásárlólista nem található.');
  }
  next();
}

// Új tétel a lista végére (a sorrend a legnagyobb sort_order + 1).
// A db paraméter a pool, vagy tranzakciónál a kapcsolat.
async function tetelBeszurasa(db, listaId, tetel) {
  const [[{ kovetkezo }]] = await db.query(
    'SELECT COALESCE(MAX(sort_order), 0) + 1 AS kovetkezo FROM shopping_list_items WHERE shopping_list_id = ?',
    [listaId]
  );
  await db.query(
    `INSERT INTO shopping_list_items (shopping_list_id, ingredient_id, name, quantity, unit, sort_order)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [listaId, tetel.ingredientId || null, tetel.name, tetel.quantity ?? null, tetel.unit || null, kovetkezo]
  );
}

// GET /api/shopping-lists – a saját listák, tételszámmal
router.get('/', async (req, res) => {
  const [sorok] = await pool.query(
    `SELECT l.id, l.name, l.created_at,
            COUNT(i.id) AS item_count,
            COALESCE(SUM(i.is_checked), 0) AS checked_count
     FROM shopping_lists l
     LEFT JOIN shopping_list_items i ON i.shopping_list_id = l.id
     WHERE l.user_id = ?
     GROUP BY l.id, l.name, l.created_at
     ORDER BY l.created_at DESC, l.id DESC`,
    [req.user.id]
  );
  const listak = sorok.map((sor) => ({
    id: sor.id,
    name: sor.name,
    createdAt: sor.created_at,
    itemCount: sor.item_count,
    checkedCount: Number(sor.checked_count),
  }));
  res.json({ success: true, data: listak });
});

// POST /api/shopping-lists  { "name": "Hétvége" } – üres lista
router.post('/', ujListaValidation, async (req, res) => {
  const [eredmeny] = await pool.query('INSERT INTO shopping_lists (user_id, name) VALUES (?, ?)', [req.user.id, req.body.name]);
  res.status(201).json({ success: true, data: await listaTetelekkel(eredmeny.insertId) });
});

// POST /api/shopping-lists/from-recipe  { "recipeId": 1, "servings": 4, "listId": null }
// Egy recept hozzávalói az adagszám szerint átszámolva: új listára, vagy (listId esetén) egy meglévőhöz.
// Meglévő listánál az azonos alapanyag + mértékegység mennyiségei összeadódnak.
router.post('/from-recipe', receptbolValidation, async (req, res) => {
  const { recipeId, servings, listId } = req.body;

  const [receptek] = await pool.query('SELECT id, title, servings FROM recipes WHERE id = ?', [recipeId]);
  if (receptek.length === 0) {
    return hiba(res, 404, 'RECIPE_NOT_FOUND', 'A recept nem található.');
  }
  const recept = receptek[0];
  if (listId) {
    const [sajat] = await pool.query('SELECT 1 FROM shopping_lists WHERE id = ? AND user_id = ?', [listId, req.user.id]);
    if (sajat.length === 0) {
      return hiba(res, 404, 'LIST_NOT_FOUND', 'A bevásárlólista nem található.');
    }
  }
  const celAdag = servings || recept.servings;
  const receptHozzavaloi = await hozzavalok(recipeId);

  // Tranzakció: vagy minden tétel felkerül, vagy egy sem.
  const kapcsolat = await pool.getConnection();
  let ujListaId = listId;
  try {
    await kapcsolat.beginTransaction();
    if (!listId) {
      const [eredmeny] = await kapcsolat.query('INSERT INTO shopping_lists (user_id, name) VALUES (?, ?)', [
        req.user.id,
        `${recept.title} (${celAdag} adag)`,
      ]);
      ujListaId = eredmeny.insertId;
    }

    for (const h of receptHozzavaloi) {
      const mennyiseg = adagSzamolas(h.quantity, recept.servings, celAdag);
      // Van már ilyen (nem kipipált) tétel ugyanazzal a mértékegységgel? (<=> : NULL-ra is működő egyenlőség)
      let meglevo = null;
      if (listId) {
        const [sorok] = await kapcsolat.query(
          `SELECT id, quantity FROM shopping_list_items
           WHERE shopping_list_id = ? AND ingredient_id = ? AND unit <=> ? AND is_checked = FALSE
           LIMIT 1`,
          [listId, h.id, h.unit]
        );
        meglevo = sorok[0] || null;
      }

      if (!meglevo) {
        await tetelBeszurasa(kapcsolat, ujListaId, { ingredientId: h.id, name: h.name, quantity: mennyiseg, unit: h.unit });
      } else if (meglevo.quantity !== null && mennyiseg !== null) {
        await kapcsolat.query('UPDATE shopping_list_items SET quantity = ? WHERE id = ?', [
          kerekites(meglevo.quantity + mennyiseg),
          meglevo.id,
        ]);
      }
    }
    await kapcsolat.commit();
  } catch (err) {
    await kapcsolat.rollback();
    throw err;
  } finally {
    kapcsolat.release();
  }

  res.status(listId ? 200 : 201).json({ success: true, data: await listaTetelekkel(ujListaId) });
});

// GET /api/shopping-lists/3
router.get('/:id', idValidation, keresLista, async (req, res) => {
  res.json({ success: true, data: await listaTetelekkel(req.params.id) });
});

// PATCH /api/shopping-lists/3  { "name": "Új név" }
router.patch('/:id', atnevezesValidation, keresLista, async (req, res) => {
  await pool.query('UPDATE shopping_lists SET name = ? WHERE id = ?', [req.body.name, req.params.id]);
  res.json({ success: true, data: await listaTetelekkel(req.params.id) });
});

// DELETE /api/shopping-lists/3 – a tételek az ON DELETE CASCADE miatt vele törlődnek
router.delete('/:id', idValidation, keresLista, async (req, res) => {
  await pool.query('DELETE FROM shopping_lists WHERE id = ?', [req.params.id]);
  res.status(204).end();
});

// POST /api/shopping-lists/3/items  { "name": "kenyér", "quantity": 1, "unit": "db" } – saját tétel
router.post('/:id/items', ujTetelValidation, keresLista, async (req, res) => {
  await tetelBeszurasa(pool, req.params.id, req.body);
  res.status(201).json({ success: true, data: await listaTetelekkel(req.params.id) });
});

// DELETE /api/shopping-lists/3/items/checked – a kipipált tételek törlése
// (a /:itemId előtt kell lennie, különben a "checked" szöveget azonosítónak venné)
router.delete('/:id/items/checked', idValidation, keresLista, async (req, res) => {
  await pool.query('DELETE FROM shopping_list_items WHERE shopping_list_id = ? AND is_checked = TRUE', [req.params.id]);
  res.json({ success: true, data: await listaTetelekkel(req.params.id) });
});

// PATCH /api/shopping-lists/3/items/12  { "isChecked": true } – kipipálás vagy módosítás.
// Csak a megadott mezők módosulnak.
router.patch('/:id/items/:itemId', tetelModositasValidation, keresLista, async (req, res) => {
  const [sorok] = await pool.query('SELECT * FROM shopping_list_items WHERE id = ? AND shopping_list_id = ?', [
    req.params.itemId,
    req.params.id,
  ]);
  if (sorok.length === 0) {
    return hiba(res, 404, 'ITEM_NOT_FOUND', 'A tétel nem található.');
  }
  const regi = sorok[0];
  const { isChecked, name, quantity, unit } = req.body;
  await pool.query('UPDATE shopping_list_items SET is_checked = ?, name = ?, quantity = ?, unit = ? WHERE id = ?', [
    isChecked !== undefined ? isChecked : regi.is_checked,
    name !== undefined ? name : regi.name,
    quantity !== undefined ? quantity : regi.quantity,
    unit !== undefined ? unit : regi.unit,
    regi.id,
  ]);
  res.json({ success: true, data: await listaTetelekkel(req.params.id) });
});

// DELETE /api/shopping-lists/3/items/12
router.delete('/:id/items/:itemId', tetelIdValidation, keresLista, async (req, res) => {
  const [eredmeny] = await pool.query('DELETE FROM shopping_list_items WHERE id = ? AND shopping_list_id = ?', [
    req.params.itemId,
    req.params.id,
  ]);
  if (eredmeny.affectedRows === 0) {
    return hiba(res, 404, 'ITEM_NOT_FOUND', 'A tétel nem található.');
  }
  res.status(204).end();
});

module.exports = router;
