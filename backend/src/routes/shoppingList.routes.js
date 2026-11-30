const { Router } = require('express');
const controller = require('../controllers/shoppingList.controller');
const rules = require('../validators/shoppingList.validators');
const validate = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');

const router = Router();

// A bevásárlólisták privátak: csak a bejelentkezett felhasználó saját listái.
router.use(requireAuth);

router.get('/', controller.list);
router.post('/', rules.createList, validate, controller.create);
router.post('/from-recipe', rules.fromRecipe, validate, controller.fromRecipe);
router.get('/:id', rules.getList, validate, controller.get);
router.patch('/:id', rules.renameList, validate, controller.rename);
router.delete('/:id', rules.deleteList, validate, controller.remove);
router.post('/:id/items', rules.addItem, validate, controller.addItem);
router.delete('/:id/items/checked', rules.clearChecked, validate, controller.clearChecked);
router.patch('/:id/items/:itemId', rules.updateItem, validate, controller.updateItem);
router.delete('/:id/items/:itemId', rules.deleteItem, validate, controller.deleteItem);

module.exports = router;
