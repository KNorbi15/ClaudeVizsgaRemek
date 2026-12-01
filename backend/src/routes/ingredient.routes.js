const { Router } = require('express');
const controller = require('../controllers/ingredient.controller');
const rules = require('../validators/ingredient.validators');
const validate = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');

const router = Router();

router.get('/', rules.searchIngredients, validate, controller.search);
// Új alapanyag felvétele (pl. a recept űrlapon, ha még nincs a listában).
router.post('/', requireAuth, rules.createIngredient, validate, controller.create);

module.exports = router;
