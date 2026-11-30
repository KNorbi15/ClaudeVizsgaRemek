const { Router } = require('express');
const controller = require('../controllers/auth.controller');
const rules = require('../validators/auth.validators');
const validate = require('../middleware/validate');
const { createAuthLimiter } = require('../middleware/rateLimit');

const router = Router();
const authLimiter = createAuthLimiter();

router.get('/csrf', controller.csrf);
router.post('/register', authLimiter, rules.register, validate, controller.register);
router.post('/login', authLimiter, rules.login, validate, controller.login);
router.post('/logout', controller.logout);
// Vendégnek is 200-at ad (data: null), így a frontend hiba nélkül eldöntheti, be van-e jelentkezve.
router.get('/me', controller.me);

module.exports = router;
