const { Router } = require('express');
const controller = require('../controllers/social.controller');
const rules = require('../validators/social.validators');
const validate = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');

const router = Router();

// Minden kedvenc-művelet a bejelentkezett felhasználó saját kedvenceire vonatkozik.
router.use(requireAuth);
router.get('/', rules.listFavorites, validate, controller.listFavorites);
router.post('/:recipeId', rules.favorite, validate, controller.addFavorite);
router.delete('/:recipeId', rules.favorite, validate, controller.removeFavorite);

module.exports = router;
