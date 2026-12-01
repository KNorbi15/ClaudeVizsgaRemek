// Több modulban is használt szabályok.
const { param, query } = require('express-validator');
const validate = require('../middleware/validate');

// Az URL-ben érkező azonosító (pl. /api/recipes/:id) csak pozitív egész szám lehet.
function idSzabaly(nev = 'id') {
  return param(nev).isInt({ min: 1 }).withMessage('Az azonosítónak pozitív egész számnak kell lennie.').toInt();
}

const idValidation = [idSzabaly(), validate];

// Lapozás: ?page=2&limit=12
const lapozasSzabalyok = [
  query('page').optional().isInt({ min: 1 }).withMessage('Az oldalszám legalább 1.'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('A limit 1 és 50 között lehet.'),
];

module.exports = { idSzabaly, idValidation, lapozasSzabalyok };
