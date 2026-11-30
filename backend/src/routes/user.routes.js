const { Router } = require('express');
const controller = require('../controllers/user.controller');
const rules = require('../validators/auth.validators');
const validate = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');

const router = Router();

// A /me útvonalaknak a /:id előtt kell lenniük, különben a "me" azonosítónak számítana.
router.get('/me', requireAuth, controller.getMe);
router.put('/me', requireAuth, rules.updateProfile, validate, controller.updateMe);
router.put('/me/password', requireAuth, rules.changePassword, validate, controller.changePassword);
router.get('/:id', rules.getUser, validate, controller.getById);

module.exports = router;
