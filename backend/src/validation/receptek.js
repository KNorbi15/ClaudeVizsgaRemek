// A receptek szabályai (keresés, létrehozás, módosítás).
const { body, query } = require('express-validator');
const validate = require('../middleware/validate');
const { idSzabaly, lapozasSzabalyok } = require('./kozos');

const NEHEZSEGEK = ['easy', 'medium', 'hard'];
const RENDEZESEK = ['newest', 'oldest', 'rating', 'time', 'title'];

// A beépített receptképek útvonala, pl. /assets/recipes/gulyasleves.jpg
const SAJAT_KEP = /^\/assets\/recipes\/[a-z0-9-]+\.(jpg|png|webp)$/;

// Csak http:// vagy https:// kezdetű webcím (javascript: és data: nem).
function webcim(ertek) {
  try {
    const url = new URL(ertek);
    return (url.protocol === 'http:' || url.protocol === 'https:') && url.hostname.includes('.');
  } catch {
    return false;
  }
}

// GET /api/recipes – keresés, szűrés, rendezés, lapozás
const listaValidation = [
  ...lapozasSzabalyok,
  query('q').optional().isLength({ max: 100 }).withMessage('A keresőszó legfeljebb 100 karakter.'),
  query('category').optional().isInt({ min: 1 }).withMessage('Érvénytelen kategória.'),
  query('difficulty').optional().isIn(NEHEZSEGEK).withMessage('A nehézség lehet: könnyű, közepes vagy nehéz (easy, medium, hard).'),
  query('maxTime').optional().isInt({ min: 1 }).withMessage('A maximális idő pozitív egész szám (perc).'),
  query('author').optional().isInt({ min: 1 }).withMessage('Érvénytelen szerző.'),
  query('sort').optional().isIn(RENDEZESEK).withMessage('Ismeretlen rendezési mód.'),
  validate,
];

// GET /api/recipes/:id?servings=4
const egyReceptValidation = [
  idSzabaly(),
  query('servings').optional().isInt({ min: 1, max: 50 }).withMessage('Az adagszám 1 és 50 között lehet.'),
  validate,
];

// GET /api/recipes/by-ingredients?ids=1,9,8 – vesszővel elválasztott alapanyag-azonosítók
const alapanyagKeresesValidation = [
  query('ids')
    .exists().withMessage('Adj meg legalább egy alapanyagot.')
    .custom((ertek) => {
      const idk = String(ertek).split(',').map(Number);
      return idk.length >= 1 && idk.length <= 20 && idk.every((id) => Number.isInteger(id) && id > 0);
    })
    .withMessage('1–20 alapanyag-azonosítót adj meg vesszővel elválasztva (pl. 1,9,8).'),
  validate,
];

// POST és PUT törzse: a PUT a teljes receptet lecseréli, ezért ugyanazok a szabályok.
const receptValidation = [
  body('title').isString().trim().isLength({ min: 3, max: 150 }).withMessage('A cím 3–150 karakter hosszú legyen.'),
  body('description').isString().trim().isLength({ min: 10, max: 1000 }).withMessage('A leírás 10–1000 karakter hosszú legyen.'),
  body('categoryId').isInt({ min: 1 }).withMessage('A kategória megadása kötelező.').toInt(),
  body('prepTimeMinutes').isInt({ min: 0, max: 1440 }).withMessage('Az előkészítési idő 0–1440 perc lehet.').toInt(),
  body('cookTimeMinutes').isInt({ min: 0, max: 1440 }).withMessage('A főzési idő 0–1440 perc lehet.').toInt(),
  body('servings').isInt({ min: 1, max: 50 }).withMessage('Az adagszám 1 és 50 között lehet.').toInt(),
  body('difficulty').isIn(NEHEZSEGEK).withMessage('A nehézség lehet: könnyű, közepes vagy nehéz.'),
  // Kép: külső http(s) cím, vagy a beépített receptképek egyike (/assets/recipes/….jpg).
  body('imageUrl')
    .optional({ values: 'null' })
    .isString().trim()
    .isLength({ max: 500 })
    .custom((ertek) => SAJAT_KEP.test(ertek) || webcim(ertek))
    .withMessage('A kép címe http(s):// kezdetű, érvényes cím legyen.'),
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
  body('ingredients').custom((hozzavalok) => {
    const nevek = hozzavalok.map((h) => String(h?.name ?? '').trim().toLowerCase());
    if (new Set(nevek).size !== nevek.length) {
      throw new Error('Egy hozzávaló csak egyszer szerepelhet.');
    }
    return true;
  }),
  validate,
];

// PUT /api/recipes/:id/rating
const ertekelesValidation = [
  idSzabaly(),
  body('score').isInt({ min: 1, max: 5 }).withMessage('Az értékelés 1 és 5 közötti egész szám.').toInt(),
  validate,
];

// POST /api/recipes/:id/comments
const hozzaszolasValidation = [
  idSzabaly(),
  body('body').isString().trim().isLength({ min: 2, max: 1000 }).withMessage('A hozzászólás 2–1000 karakter hosszú legyen.'),
  validate,
];

const hozzaszolasListaValidation = [idSzabaly(), ...lapozasSzabalyok, validate];

module.exports = {
  listaValidation,
  egyReceptValidation,
  alapanyagKeresesValidation,
  receptValidation,
  ertekelesValidation,
  hozzaszolasValidation,
  hozzaszolasListaValidation,
};
