// Az összes API útvonal összefogása. Új modulnál itt kell felvenni a routert.
const { Router } = require('express');
const healthRoutes = require('./health.routes');
const authRoutes = require('./auth.routes');
const userRoutes = require('./user.routes');
const recipeRoutes = require('./recipe.routes');
const categoryRoutes = require('./category.routes');
const ingredientRoutes = require('./ingredient.routes');
const favoriteRoutes = require('./favorite.routes');
const commentRoutes = require('./comment.routes');
const adminRoutes = require('./admin.routes');
const shoppingListRoutes = require('./shoppingList.routes');
const notFound = require('../middleware/notFound');

const router = Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/recipes', recipeRoutes);
router.use('/categories', categoryRoutes);
router.use('/ingredients', ingredientRoutes);
router.use('/favorites', favoriteRoutes);
router.use('/comments', commentRoutes);
router.use('/admin', adminRoutes);
router.use('/shopping-lists', shoppingListRoutes);

// Ismeretlen /api/... útvonal: JSON 404 (nem a frontend HTML-je).
router.use(notFound);

module.exports = router;
