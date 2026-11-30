const { Router } = require('express');
const controller = require('../controllers/ingredient.controller');
const rules = require('../validators/ingredient.validators');
const validate = require('../middleware/validate');

const router = Router();

router.get('/', rules.searchIngredients, validate, controller.search);

module.exports = router;
