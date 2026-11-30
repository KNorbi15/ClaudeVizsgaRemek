const { Router } = require('express');
const controller = require('../controllers/recipe.controller');
const rules = require('../validators/recipe.validators');
const validate = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');

const router = Router();

// Olvasás: bárki (vendég is). Írás: csak bejelentkezve, a szerző vagy admin.
router.get('/', rules.listRecipes, validate, controller.list);
router.get('/:id', rules.getRecipe, validate, controller.getById);
router.post('/', requireAuth, rules.createRecipe, validate, controller.create);
router.put('/:id', requireAuth, rules.updateRecipe, validate, controller.update);
router.delete('/:id', requireAuth, rules.deleteRecipe, validate, controller.remove);

module.exports = router;
