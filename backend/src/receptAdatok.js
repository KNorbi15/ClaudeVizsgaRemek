// A receptek lekérdezése több helyen is kell (receptek, kedvencek, bevásárlólista),
// ezért a közös részek itt vannak.
const { pool } = require('./db');
const { hiba, adagSzamolas } = require('./segedek');

// A lista- és részletnézet közös SELECT-je. A szerző és a kategória JOIN-nal jön,
// az értékelés és a kedvencek száma allekérdezéssel. A reviews táblában a csak hozzászólásnál
// a score NULL: az AVG és a COUNT(score) a NULL-t kihagyja, így csak a csillagok számítanak.
const RECEPT_SELECT = `
  SELECT
    r.id, r.title, r.description, r.instructions,
    r.prep_time_minutes, r.cook_time_minutes, r.servings, r.difficulty, r.image_url,
    r.created_at,
    c.id AS category_id, c.name AS category_name,
    u.id AS author_id, u.username AS author_username, u.display_name AS author_display_name,
    (SELECT ROUND(AVG(rv.score), 1) FROM reviews rv WHERE rv.recipe_id = r.id) AS avg_rating,
    (SELECT COUNT(rv.score) FROM reviews rv WHERE rv.recipe_id = r.id) AS rating_count,
    (SELECT COUNT(*) FROM favorites f WHERE f.recipe_id = r.id) AS favorite_count
  FROM recipes r
  JOIN categories c ON c.id = r.category_id
  JOIN users u ON u.id = r.user_id`;

// Egy adatbázis-sorból a frontendnek küldött recept objektum.
// (Az adatbázisban snake_case, a JSON-ban camelCase nevek vannak.)
function receptObjektum(sor) {
  return {
    id: sor.id,
    title: sor.title,
    description: sor.description,
    // A lépések egy szövegben, soronként vannak tárolva.
    steps: sor.instructions.split('\n').filter((lepes) => lepes.trim() !== ''),
    prepTimeMinutes: sor.prep_time_minutes,
    cookTimeMinutes: sor.cook_time_minutes,
    totalTimeMinutes: sor.prep_time_minutes + sor.cook_time_minutes,
    servings: sor.servings,
    difficulty: sor.difficulty,
    imageUrl: sor.image_url,
    category: { id: sor.category_id, name: sor.category_name },
    author: { id: sor.author_id, username: sor.author_username, displayName: sor.author_display_name },
    rating: { average: sor.avg_rating, count: sor.rating_count },
    favoriteCount: sor.favorite_count,
    createdAt: sor.created_at,
  };
}

// Egy recept hozzávalói a recept sorrendjében.
async function hozzavalok(receptId) {
  const [sorok] = await pool.query(
    `SELECT i.id, i.name, ri.quantity, ri.unit, ri.note
     FROM recipe_ingredients ri
     JOIN ingredients i ON i.id = ri.ingredient_id
     WHERE ri.recipe_id = ?
     ORDER BY ri.sort_order, i.name`,
    [receptId]
  );
  return sorok;
}

// Egy recept minden adata (hozzávalókkal), vagy null, ha nincs ilyen.
// Az adag megadásával a mennyiségek át vannak számolva (adagkalkulátor).
// Bejelentkezett felhasználónak azt is visszaadjuk, kedvence-e és hány csillagot adott.
async function receptReszletek(id, user = null, adag = null) {
  const [sorok] = await pool.query(`${RECEPT_SELECT} WHERE r.id = ?`, [id]);
  if (sorok.length === 0) {
    return null;
  }
  const recept = receptObjektum(sorok[0]);
  const celAdag = adag || recept.servings;
  recept.scaledServings = celAdag;
  recept.ingredients = (await hozzavalok(id)).map((h) => ({
    ...h,
    quantity: adagSzamolas(h.quantity, recept.servings, celAdag),
  }));

  recept.viewer = null;
  if (user) {
    const [kedvenc] = await pool.query('SELECT 1 FROM favorites WHERE user_id = ? AND recipe_id = ?', [user.id, id]);
    const [ertekeles] = await pool.query('SELECT score FROM reviews WHERE user_id = ? AND recipe_id = ?', [user.id, id]);
    recept.viewer = { isFavorite: kedvenc.length > 0, myRating: ertekeles.length > 0 ? ertekeles[0].score : null };
  }
  return recept;
}

// Middleware (mint a suliban a findItem): az URL-ben lévő :id alapján megkeresi a receptet.
// Ha nincs ilyen, 404-et ad; ha van, a req.recept mezőbe teszi (id, szerző, adagszám, cím).
async function keresRecept(req, res, next) {
  const [sorok] = await pool.query('SELECT id, user_id, servings, title FROM recipes WHERE id = ?', [req.params.id]);
  if (sorok.length === 0) {
    return hiba(res, 404, 'RECIPE_NOT_FOUND', 'A recept nem található.');
  }
  req.recept = sorok[0];
  next();
}

module.exports = { RECEPT_SELECT, receptObjektum, hozzavalok, receptReszletek, keresRecept };
