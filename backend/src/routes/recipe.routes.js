const { Router } = require('express');
const controller = require('../controllers/recipe.controller');
const rules = require('../validators/recipe.validators');
const validate = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');
const social = require('../controllers/social.controller');
const socialRules = require('../validators/social.validators');

const router = Router();

// Olvasás: bárki (vendég is). Írás: csak bejelentkezve, a szerző vagy admin.
router.get('/', rules.listRecipes, validate, controller.list);
// A /by-ingredients útvonalnak a /:id előtt kell lennie.
router.get('/by-ingredients', rules.byIngredients, validate, controller.byIngredients);
router.get('/:id', rules.getRecipe, validate, controller.getById);
router.post('/', requireAuth, rules.createRecipe, validate, controller.create);
router.put('/:id', requireAuth, rules.updateRecipe, validate, controller.update);
router.delete('/:id', requireAuth, rules.deleteRecipe, validate, controller.remove);

// Értékelés és hozzászólások egy recepthez
router.put('/:id/rating', requireAuth, socialRules.rate, validate, social.rate);
router.delete('/:id/rating', requireAuth, socialRules.unrate, validate, social.unrate);
router.get('/:id/comments', socialRules.listComments, validate, social.listComments);
router.post('/:id/comments', requireAuth, socialRules.addComment, validate, social.addComment);

module.exports = router;
