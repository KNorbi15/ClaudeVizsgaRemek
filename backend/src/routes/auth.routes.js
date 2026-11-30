const { Router } = require('express');
const controller = require('../controllers/auth.controller');
const rules = require('../validators/auth.validators');
const validate = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');
const { createAuthLimiter } = require('../middleware/rateLimit');

const router = Router();
const authLimiter = createAuthLimiter();

router.get('/csrf', controller.csrf);
router.post('/register', authLimiter, rules.register, validate, controller.register);
router.post('/login', authLimiter, rules.login, validate, controller.login);
router.post('/logout', controller.logout);
router.get('/me', requireAuth, controller.me);

module.exports = router;
