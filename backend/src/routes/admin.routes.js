const { Router } = require('express');
const controller = require('../controllers/admin.controller');
const rules = require('../validators/social.validators');
const validate = require('../middleware/validate');
const { requireRole } = require('../middleware/auth');

const router = Router();

// Minden /api/admin végpont csak adminnak érhető el.
router.use(requireRole('admin'));
router.get('/users', controller.listUsers);
router.patch('/users/:id', rules.setUserActive, validate, controller.setUserActive);

module.exports = router;
