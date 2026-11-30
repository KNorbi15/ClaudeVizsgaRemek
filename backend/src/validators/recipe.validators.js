const { body, query } = require('express-validator');
const { idParam } = require('./common.validators');

const DIFFICULTIES = ['easy', 'medium', 'hard'];
const SORTS = ['newest', 'oldest', 'rating', 'time', 'title'];

// A beépített receptképek útvonala, pl. /assets/recipes/gulyasleves.jpg
const LOCAL_IMAGE = /^\/assets\/recipes\/[a-z0-9-]+\.(jpg|png|webp)$/;

// Csak http:// vagy https:// kezdetű, gépnévvel rendelkező cím (javascript: és data: nem).
function isWebUrl(value) {
  try {
    const url = new URL(value);
    return (url.protocol === 'http:' || url.protocol === 'https:') && url.hostname.includes('.');
  } catch {
    return false;
  }
}

// GET /api/recipes – keresés, szűrés, rendezés, lapozás
const listRecipes = [
  query('page').optional().isInt({ min: 1 }).withMessage('Az oldalszám legalább 1.').toInt(),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('A limit 1 és 50 között lehet.').toInt(),
  query('q').optional().trim().isLength({ max: 100 }).withMessage('A keresőszó legfeljebb 100 karakter.'),
  query('category').optional().isInt({ min: 1 }).withMessage('Érvénytelen kategória.').toInt(),
  query('difficulty').optional().isIn(DIFFICULTIES).withMessage(`A nehézség lehetséges értékei: ${DIFFICULTIES.join(', ')}.`),
  query('maxTime').optional().isInt({ min: 1 }).withMessage('A maximális idő pozitív egész szám (perc).').toInt(),
  query('author').optional().isInt({ min: 1 }).withMessage('Érvénytelen szerző.').toInt(),
  query('sort').optional().isIn(SORTS).withMessage(`A rendezés lehetséges értékei: ${SORTS.join(', ')}.`),
];

// POST és PUT törzse: a PUT a teljes receptet lecseréli, ezért ugyanazok a szabályok.
const recipeBody = [
  body('title').isString().trim().isLength({ min: 3, max: 150 }).withMessage('A cím 3–150 karakter hosszú legyen.'),
  body('description').isString().trim().isLength({ min: 10, max: 1000 }).withMessage('A leírás 10–1000 karakter hosszú legyen.'),
  body('categoryId').isInt({ min: 1 }).withMessage('A kategória megadása kötelező.').toInt(),
  body('prepTimeMinutes').isInt({ min: 0, max: 1440 }).withMessage('Az előkészítési idő 0–1440 perc lehet.').toInt(),
  body('cookTimeMinutes').isInt({ min: 0, max: 1440 }).withMessage('A főzési idő 0–1440 perc lehet.').toInt(),
  body('servings').isInt({ min: 1, max: 50 }).withMessage('Az adagszám 1 és 50 között lehet.').toInt(),
  body('difficulty').isIn(DIFFICULTIES).withMessage(`A nehézség lehetséges értékei: ${DIFFICULTIES.join(', ')}.`),
  // Kép: külső http(s) cím, vagy a beépített receptképek egyike (/assets/recipes/….jpg).
  body('imageUrl')
    .optional({ values: 'null' })
    .isString()
    .trim()
    .isLength({ max: 500 })
    .custom((value) => LOCAL_IMAGE.test(value) || isWebUrl(value))
    .withMessage('A kép URL-je http(s):// kezdetű, érvényes cím legyen.'),
  body('steps').isArray({ min: 1, max: 50 }).withMessage('Legalább 1, legfeljebb 50 lépést kell megadni.'),
  body('steps.*').isString().trim().isLength({ min: 3, max: 1000 }).withMessage('Egy lépés 3–1000 karakter hosszú legyen.'),
  body('ingredients').isArray({ min: 1, max: 50 }).withMessage('Legalább 1, legfeljebb 50 hozzávalót kell megadni.'),
  body('ingredients.*.name').isString().trim().toLowerCase().isLength({ min: 2, max: 100 }).withMessage('A hozzávaló neve 2–100 karakter legyen.'),
  body('ingredients.*.quantity')
    .optional({ values: 'null' })
    .isFloat({ gt: 0, max: 999999 }).withMessage('A mennyiség pozitív szám legyen (vagy hagyd üresen: „ízlés szerint”).')
    .toFloat(),
  body('ingredients.*.unit').optional({ values: 'null' }).isString().trim().isLength({ max: 20 }).withMessage('A mértékegység legfeljebb 20 karakter.'),
  body('ingredients.*.note').optional({ values: 'null' }).isString().trim().isLength({ max: 100 }).withMessage('A megjegyzés legfeljebb 100 karakter.'),
  body('ingredients').custom((ingredients) => {
    const names = ingredients.map((i) => String(i?.name ?? '').trim().toLowerCase());
    if (new Set(names).size !== names.length) {
      throw new Error('Egy hozzávaló csak egyszer szerepelhet.');
    }
    return true;
  }),
];

// GET /api/recipes/by-ingredients?ids=1,9,8 – vesszővel elválasztott alapanyag-azonosítók
const byIngredients = [
  query('ids')
    .exists().withMessage('Adj meg legalább egy alapanyagot.')
    .customSanitizer((value) => String(value).split(',').map((part) => Number(part.trim())))
    .custom((ids) => ids.length >= 1 && ids.length <= 20 && ids.every((id) => Number.isInteger(id) && id > 0))
    .withMessage('1–20 alapanyag-azonosítót adj meg vesszővel elválasztva (pl. 1,9,8).'),
];

module.exports = {
  listRecipes,
  byIngredients,
  getRecipe: [
    idParam(),
    query('servings').optional().isInt({ min: 1, max: 50 }).withMessage('Az adagszám 1 és 50 között lehet.').toInt(),
  ],
  createRecipe: recipeBody,
  updateRecipe: [idParam(), ...recipeBody],
  deleteRecipe: [idParam()],
  DIFFICULTIES,
  SORTS,
};
