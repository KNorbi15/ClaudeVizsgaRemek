const { Router } = require('express');
const controller = require('../controllers/social.controller');
const rules = require('../validators/social.validators');
const validate = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');

const router = Router();

router.delete('/:id', requireAuth, rules.deleteComment, validate, controller.deleteComment);

module.exports = router;
