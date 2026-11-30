// Az összes API útvonal összefogása. Új modulnál itt kell felvenni a routert.
const { Router } = require('express');
const healthRoutes = require('./health.routes');
const notFound = require('../middleware/notFound');

const router = Router();

router.use('/health', healthRoutes);

// Ismeretlen /api/... útvonal: JSON 404 (nem a frontend HTML-je).
router.use(notFound);

module.exports = router;
