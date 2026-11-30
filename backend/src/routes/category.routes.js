const { Router } = require('express');
const controller = require('../controllers/category.controller');
const rules = require('../validators/category.validators');
const validate = require('../middleware/validate');
const { requireRole } = require('../middleware/auth');

const router = Router();

// Listázás: bárki. Létrehozás, módosítás, törlés: csak admin.
router.get('/', controller.list);
router.post('/', requireRole('admin'), rules.createCategory, validate, controller.create);
router.put('/:id', requireRole('admin'), rules.updateCategory, validate, controller.update);
router.delete('/:id', requireRole('admin'), rules.deleteCategory, validate, controller.remove);

module.exports = router;
