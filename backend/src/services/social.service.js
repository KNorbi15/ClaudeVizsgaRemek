// Közösségi funkciók: kedvencek, értékelések, hozzászólások.
const recipeModel = require('../models/recipe.model');
const favoriteModel = require('../models/favorite.model');
const ratingModel = require('../models/rating.model');
const commentModel = require('../models/comment.model');
const AppError = require('../utils/AppError');

const DEFAULT_LIMIT = 12;

function pagination(page, limit, total) {
  return { page, limit, totalItems: total, totalPages: Math.ceil(total / limit) };
}

async function ensureRecipeExists(recipeId) {
  if (!(await recipeModel.exists(recipeId))) {
    throw new AppError(404, 'RECIPE_NOT_FOUND', 'A recept nem található.');
  }
}

// --- Kedvencek ---------------------------------------------------------------

async function listFavorites(userId, { page = 1, limit = DEFAULT_LIMIT }) {
  const { items, total } = await recipeModel.findFavoritesOf(userId, limit, (page - 1) * limit);
  return { items, pagination: pagination(page, limit, total) };
}

// Visszaadja, hogy újonnan került-e be (201) vagy már benne volt (200).
async function addFavorite(userId, recipeId) {
  await ensureRecipeExists(recipeId);
  const created = await favoriteModel.add(userId, recipeId);
  return { created };
}

async function removeFavorite(userId, recipeId) {
  const removed = await favoriteModel.remove(userId, recipeId);
  if (!removed) {
    throw new AppError(404, 'FAVORITE_NOT_FOUND', 'A recept nincs a kedvenceid között.');
  }
}

// --- Értékelések -------------------------------------------------------------

async function rateRecipe(user, recipeId, score) {
  const ownerId = await recipeModel.findOwnerId(recipeId);
  if (ownerId === null) {
    throw new AppError(404, 'RECIPE_NOT_FOUND', 'A recept nem található.');
  }
  if (ownerId === user.id) {
    throw new AppError(403, 'OWN_RECIPE', 'A saját receptedet nem értékelheted.');
  }
  await ratingModel.upsert(user.id, recipeId, score);
  return { myRating: score, rating: await ratingModel.summary(recipeId) };
}

async function removeRating(userId, recipeId) {
  const removed = await ratingModel.remove(userId, recipeId);
  if (!removed) {
    throw new AppError(404, 'RATING_NOT_FOUND', 'Ezt a receptet még nem értékelted.');
  }
  return { myRating: null, rating: await ratingModel.summary(recipeId) };
}

// --- Hozzászólások -----------------------------------------------------------

async function listComments(recipeId, { page = 1, limit = 20 }) {
  await ensureRecipeExists(recipeId);
  const { items, total } = await commentModel.findByRecipe(recipeId, limit, (page - 1) * limit);
  return { items, pagination: pagination(page, limit, total) };
}

async function addComment(user, recipeId, body) {
  await ensureRecipeExists(recipeId);
  const id = await commentModel.insert(recipeId, user.id, body);
  return commentModel.findById(id);
}

// Hozzászólást a szerzője vagy admin (moderáció) törölhet.
async function deleteComment(user, commentId) {
  const comment = await commentModel.findById(commentId);
  if (!comment) {
    throw new AppError(404, 'COMMENT_NOT_FOUND', 'A hozzászólás nem található.');
  }
  if (comment.author.id !== user.id && user.role !== 'admin') {
    throw new AppError(403, 'FORBIDDEN', 'Csak a saját hozzászólásodat törölheted.');
  }
  await commentModel.remove(commentId);
}

// A recept részletes nézetéhez: a bejelentkezett felhasználó saját állapota.
async function viewerState(userId, recipeId) {
  const [isFavorite, myRating] = await Promise.all([
    favoriteModel.exists(userId, recipeId),
    ratingModel.findScore(userId, recipeId),
  ]);
  return { isFavorite, myRating };
}

module.exports = {
  listFavorites,
  addFavorite,
  removeFavorite,
  rateRecipe,
  removeRating,
  listComments,
  addComment,
  deleteComment,
  viewerState,
};
