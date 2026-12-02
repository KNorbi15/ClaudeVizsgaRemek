// /api/recipes – receptek listázása, keresése, létrehozása, módosítása, törlése,
// valamint az értékelések és hozzászólások.
const express = require('express');
const router = express.Router();

const { pool } = require('../db');
const { hiba, lapozas, lapozasiAdatok, likeVedelem } = require('../segedek');
const { csakBejelentkezve, modosithatja } = require('../middleware/jogosultsag');
const { RECEPT_SELECT, receptObjektum, receptReszletek, keresRecept } = require('../receptAdatok');
const { idValidation } = require('../validation/kozos');
const {
  listaValidation,
  egyReceptValidation,
  alapanyagKeresesValidation,
  receptValidation,
  ertekelesValidation,
  hozzaszolasValidation,
  hozzaszolasListaValidation,
} = require('../validation/receptek');

// A rendezési lehetőségek fix listája. A felhasználó csak a kulcsot adja meg (pl. ?sort=rating),
// az SQL részletet mi választjuk ki, így ide nem kerülhet idegen SQL.
const RENDEZES = {
  newest: 'r.created_at DESC, r.id DESC',
  oldest: 'r.created_at ASC, r.id ASC',
  rating: 'avg_rating IS NULL, avg_rating DESC, rating_count DESC, r.id DESC',
  time: '(r.prep_time_minutes + r.cook_time_minutes) ASC, r.id ASC',
  title: 'r.title ASC, r.id ASC',
};

// ---------- Receptek ----------

// GET /api/recipes?q=leves&category=1&difficulty=easy&maxTime=30&sort=rating&page=1
// A WHERE feltételeket a megadott szűrők alapján rakjuk össze, az értékek ? helyére kerülnek.
router.get('/', listaValidation, async (req, res) => {
  const { page, limit, offset } = lapozas(req.query, 12);
  const feltetelek = [];
  const ertekek = [];

  const kereses = (req.query.q || '').trim();
  if (kereses) {
    feltetelek.push('(r.title LIKE ? OR r.description LIKE ?)');
    ertekek.push(`%${likeVedelem(kereses)}%`, `%${likeVedelem(kereses)}%`);
  }
  if (req.query.category) {
    feltetelek.push('r.category_id = ?');
    ertekek.push(Number(req.query.category));
  }
  if (req.query.difficulty) {
    feltetelek.push('r.difficulty = ?');
    ertekek.push(req.query.difficulty);
  }
  if (req.query.maxTime) {
    feltetelek.push('(r.prep_time_minutes + r.cook_time_minutes) <= ?');
    ertekek.push(Number(req.query.maxTime));
  }
  if (req.query.author) {
    feltetelek.push('r.user_id = ?');
    ertekek.push(Number(req.query.author));
  }

  const where = feltetelek.length > 0 ? `WHERE ${feltetelek.join(' AND ')}` : '';
  const rendezes = RENDEZES[req.query.sort] || RENDEZES.newest;

  const [sorok] = await pool.query(`${RECEPT_SELECT} ${where} ORDER BY ${rendezes} LIMIT ? OFFSET ?`, [...ertekek, limit, offset]);
  const [[{ osszes }]] = await pool.query(`SELECT COUNT(*) AS osszes FROM recipes r ${where}`, ertekek);

  res.json({ success: true, data: { items: sorok.map(receptObjektum), pagination: lapozasiAdatok(page, limit, osszes) } });
});

// GET /api/recipes/by-ingredients?ids=1,9,8 – „Mi van itthon?”
// Azok a receptek, amelyekben a megadott alapanyagok közül legalább egy szerepel.
// Elöl azok, amelyekből a legtöbb megvan, azon belül amelyekből a legkevesebb hiányzik
// (azonos egyezésnél a kevesebb hozzávalós recept hiányzik kevesebbel).
// (Ennek a /:id előtt kell lennie, különben a "by-ingredients" szöveget azonosítónak venné.)
router.get('/by-ingredients', alapanyagKeresesValidation, async (req, res) => {
  const idk = String(req.query.ids).split(',').map(Number);

  // 1. lépés: receptenként hány hozzávaló van meg a megadottak közül (matched), és hány van összesen (total).
  const [talalatok] = await pool.query(
    `SELECT recipe_id,
            SUM(ingredient_id IN (?)) AS matched,
            COUNT(*) AS total
     FROM recipe_ingredients
     GROUP BY recipe_id
     HAVING matched > 0
     ORDER BY matched DESC, total ASC, recipe_id DESC
     LIMIT 24`,
    [idk]
  );
  if (talalatok.length === 0) {
    return res.json({ success: true, data: [] });
  }
  const receptIdk = talalatok.map((t) => t.recipe_id);

  // 2. lépés: a talált receptek adatai és a hiányzó hozzávalók nevei.
  const [sorok] = await pool.query(`${RECEPT_SELECT} WHERE r.id IN (?)`, [receptIdk]);
  const [hianyzok] = await pool.query(
    `SELECT ri.recipe_id, i.name
     FROM recipe_ingredients ri
     JOIN ingredients i ON i.id = ri.ingredient_id
     WHERE ri.recipe_id IN (?) AND ri.ingredient_id NOT IN (?)
     ORDER BY ri.sort_order`,
    [receptIdk, idk]
  );

  // A receptek az 1. lépés sorrendjében kerülnek a válaszba.
  const receptek = talalatok.map((t) => ({
    ...receptObjektum(sorok.find((sor) => sor.id === t.recipe_id)),
    match: {
      matched: Number(t.matched),
      total: t.total,
      missing: hianyzok.filter((h) => h.recipe_id === t.recipe_id).map((h) => h.name),
    },
  }));
  res.json({ success: true, data: receptek });
});

// GET /api/recipes/5?servings=2 – egy recept minden adata (a mennyiségek az adagszámra átszámolva)
router.get('/:id', egyReceptValidation, async (req, res) => {
  const recept = await receptReszletek(req.params.id, req.user, Number(req.query.servings) || null);
  if (!recept) {
    return hiba(res, 404, 'RECIPE_NOT_FOUND', 'A recept nem található.');
  }
  res.json({ success: true, data: recept });
});

// Létrehozásnál és módosításnál is meg kell nézni, hogy létezik-e a kategória.
async function rosszKategoria(res, kategoriaId) {
  const [sorok] = await pool.query('SELECT 1 FROM categories WHERE id = ?', [kategoriaId]);
  if (sorok.length > 0) {
    return false;
  }
  hiba(res, 400, 'VALIDATION_ERROR', 'Hibás bemeneti adatok.', [
    { field: 'categoryId', message: 'A megadott kategória nem létezik.' },
  ]);
  return true;
}

// A recept és a hozzávalói mentése TRANZAKCIÓBAN: vagy minden mentődik, vagy semmi.
// Ha receptId null, új receptet szúr be, különben a meglévőt módosítja. Visszaadja a recept id-ját.
async function receptMentese(receptId, userId, r) {
  const kapcsolat = await pool.getConnection();
  try {
    await kapcsolat.beginTransaction();
    const adatok = [
      r.categoryId, r.title, r.description, r.steps.join('\n'),
      r.prepTimeMinutes, r.cookTimeMinutes, r.servings, r.difficulty, r.imageUrl || null,
    ];

    if (receptId === null) {
      const [eredmeny] = await kapcsolat.query(
        `INSERT INTO recipes (category_id, title, description, instructions,
           prep_time_minutes, cook_time_minutes, servings, difficulty, image_url, user_id)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [...adatok, userId]
      );
      receptId = eredmeny.insertId;
    } else {
      await kapcsolat.query(
        `UPDATE recipes SET category_id = ?, title = ?, description = ?, instructions = ?,
           prep_time_minutes = ?, cook_time_minutes = ?, servings = ?, difficulty = ?, image_url = ?
         WHERE id = ?`,
        [...adatok, receptId]
      );
      // A hozzávalókat egyszerűbb teljesen lecserélni, mint egyenként összehasonlítani.
      await kapcsolat.query('DELETE FROM recipe_ingredients WHERE recipe_id = ?', [receptId]);
    }

    for (let i = 0; i < r.ingredients.length; i++) {
      const h = r.ingredients[i];
      // Ha az alapanyag még nincs az adatbázisban, felvesszük (a név egyedi, az IGNORE nem duplikál).
      await kapcsolat.query('INSERT IGNORE INTO ingredients (name) VALUES (?)', [h.name]);
      const [[alapanyag]] = await kapcsolat.query('SELECT id FROM ingredients WHERE name = ?', [h.name]);
      await kapcsolat.query(
        `INSERT INTO recipe_ingredients (recipe_id, ingredient_id, quantity, unit, note, sort_order)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [receptId, alapanyag.id, h.quantity ?? null, h.unit || null, h.note || null, i + 1]
      );
    }

    await kapcsolat.commit();
    return receptId;
  } catch (err) {
    await kapcsolat.rollback();
    throw err;
  } finally {
    kapcsolat.release();
  }
}

// POST /api/recipes – új recept (bejelentkezve)
router.post('/', csakBejelentkezve, receptValidation, async (req, res) => {
  if (await rosszKategoria(res, req.body.categoryId)) {
    return;
  }
  const id = await receptMentese(null, req.user.id, req.body);
  res.location(`/api/recipes/${id}`);
  res.status(201).json({ success: true, data: await receptReszletek(id, req.user) });
});

// PUT /api/recipes/5 – teljes módosítás (csak a szerző vagy admin)
router.put('/:id', csakBejelentkezve, idValidation, keresRecept, receptValidation, async (req, res) => {
  if (!modosithatja(req.user, req.recept.user_id)) {
    return hiba(res, 403, 'FORBIDDEN', 'Csak a saját receptedet módosíthatod.');
  }
  if (await rosszKategoria(res, req.body.categoryId)) {
    return;
  }
  await receptMentese(req.recept.id, req.user.id, req.body);
  res.json({ success: true, data: await receptReszletek(req.recept.id, req.user) });
});

// DELETE /api/recipes/5 (csak a szerző vagy admin)
// A hozzávalók, vélemények (értékelés, hozzászólás) és kedvencek az ON DELETE CASCADE miatt törlődnek.
router.delete('/:id', csakBejelentkezve, idValidation, keresRecept, async (req, res) => {
  if (!modosithatja(req.user, req.recept.user_id)) {
    return hiba(res, 403, 'FORBIDDEN', 'Csak a saját receptedet törölheted.');
  }
  await pool.query('DELETE FROM recipes WHERE id = ?', [req.recept.id]);
  res.status(204).end();
});

// ---------- Értékelés és hozzászólás ----------
// Mindkettő a reviews táblában van: egy felhasználónak egy receptről egy sora (véleménye) lehet.
// A score a csillag (NULL, ha csak hozzászólt), a body a szöveg (NULL, ha csak értékelt).
// Ha egy sorból mindkettő eltűnik, a sort töröljük (velemenyTakaritas).

async function velemenyTakaritas(userId, receptId) {
  await pool.query('DELETE FROM reviews WHERE user_id = ? AND recipe_id = ? AND score IS NULL AND body IS NULL', [userId, receptId]);
}

// Az értékelés átlaga és darabszáma (a válaszban visszaküldjük, hogy a csillagok frissüljenek).
async function ertekelesOsszesito(receptId) {
  const [[sor]] = await pool.query(
    'SELECT ROUND(AVG(score), 1) AS average, COUNT(score) AS count FROM reviews WHERE recipe_id = ?',
    [receptId]
  );
  return { average: sor.average, count: sor.count };
}

// PUT /api/recipes/5/rating  { "score": 4 } – egy felhasználó egy receptet egyszer értékelhet,
// újabb értékelésnél a régi módosul (ON DUPLICATE KEY UPDATE). A saját receptet nem lehet értékelni.
router.put('/:id/rating', csakBejelentkezve, ertekelesValidation, keresRecept, async (req, res) => {
  if (req.recept.user_id === req.user.id) {
    return hiba(res, 403, 'OWN_RECIPE', 'A saját receptedet nem értékelheted.');
  }
  await pool.query(
    `INSERT INTO reviews (user_id, recipe_id, score) VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE score = VALUES(score)`,
    [req.user.id, req.recept.id, req.body.score]
  );
  res.json({ success: true, data: { myRating: req.body.score, rating: await ertekelesOsszesito(req.recept.id) } });
});

// DELETE /api/recipes/5/rating – a saját értékelés visszavonása (a hozzászólás megmarad)
router.delete('/:id/rating', csakBejelentkezve, idValidation, async (req, res) => {
  const [eredmeny] = await pool.query(
    'UPDATE reviews SET score = NULL WHERE user_id = ? AND recipe_id = ? AND score IS NOT NULL',
    [req.user.id, req.params.id]
  );
  if (eredmeny.affectedRows === 0) {
    return hiba(res, 404, 'RATING_NOT_FOUND', 'Ezt a receptet még nem értékelted.');
  }
  await velemenyTakaritas(req.user.id, req.params.id);
  res.json({ success: true, data: { myRating: null, rating: await ertekelesOsszesito(req.params.id) } });
});

const HOZZASZOLAS_SELECT = `
  SELECT rv.id, rv.recipe_id, rv.user_id, rv.score, rv.body, rv.created_at, u.username, u.display_name
  FROM reviews rv
  JOIN users u ON u.id = rv.user_id`;

function hozzaszolasObjektum(sor) {
  return {
    id: sor.id,
    recipeId: sor.recipe_id,
    body: sor.body,
    score: sor.score, // a hozzászóló csillagai is látszanak (vagy null)
    createdAt: sor.created_at,
    author: { id: sor.user_id, username: sor.username, displayName: sor.display_name },
  };
}

// GET /api/recipes/5/comments?page=1 – legújabb elöl (csak azok a vélemények, amelyekben van szöveg)
router.get('/:id/comments', hozzaszolasListaValidation, keresRecept, async (req, res) => {
  const { page, limit, offset } = lapozas(req.query, 20);
  const [sorok] = await pool.query(
    `${HOZZASZOLAS_SELECT} WHERE rv.recipe_id = ? AND rv.body IS NOT NULL
     ORDER BY rv.created_at DESC, rv.id DESC LIMIT ? OFFSET ?`,
    [req.recept.id, limit, offset]
  );
  const [[{ osszes }]] = await pool.query(
    'SELECT COUNT(*) AS osszes FROM reviews WHERE recipe_id = ? AND body IS NOT NULL',
    [req.recept.id]
  );
  res.json({ success: true, data: { items: sorok.map(hozzaszolasObjektum), pagination: lapozasiAdatok(page, limit, osszes) } });
});

// POST /api/recipes/5/comments  { "body": "Nagyon finom lett!" }
// Egy receptnél egy hozzászólásod lehet: ha már írtál, az új szöveg felülírja a régit.
// A saját receptedhez is hozzászólhatsz (ilyenkor a score NULL marad).
router.post('/:id/comments', csakBejelentkezve, hozzaszolasValidation, keresRecept, async (req, res) => {
  const [eredmeny] = await pool.query(
    `INSERT INTO reviews (user_id, recipe_id, body) VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE body = VALUES(body)`,
    [req.user.id, req.recept.id, req.body.body]
  );
  const [sorok] = await pool.query(`${HOZZASZOLAS_SELECT} WHERE rv.user_id = ? AND rv.recipe_id = ?`, [req.user.id, req.recept.id]);
  // affectedRows: 1 = új sor jött létre, 2 = a meglévő sor módosult
  res.status(eredmeny.affectedRows === 1 ? 201 : 200).json({ success: true, data: hozzaszolasObjektum(sorok[0]) });
});

module.exports = router;
