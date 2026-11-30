const socialService = require('../services/social.service');
const { sendSuccess } = require('../utils/response');

async function listFavorites(req, res) {
  sendSuccess(res, await socialService.listFavorites(req.user.id, req.validated));
}

async function addFavorite(req, res) {
  const { created } = await socialService.addFavorite(req.user.id, req.validated.recipeId);
  sendSuccess(res, { recipeId: req.validated.recipeId, isFavorite: true }, created ? 201 : 200);
}

async function removeFavorite(req, res) {
  await socialService.removeFavorite(req.user.id, req.validated.recipeId);
  res.status(204).end();
}

async function rate(req, res) {
  sendSuccess(res, await socialService.rateRecipe(req.user, req.validated.id, req.validated.score));
}

async function unrate(req, res) {
  sendSuccess(res, await socialService.removeRating(req.user.id, req.validated.id));
}

async function listComments(req, res) {
  const { id, ...paging } = req.validated;
  sendSuccess(res, await socialService.listComments(id, paging));
}

async function addComment(req, res) {
  sendSuccess(res, await socialService.addComment(req.user, req.validated.id, req.validated.body), 201);
}

async function deleteComment(req, res) {
  await socialService.deleteComment(req.user, req.validated.id);
  res.status(204).end();
}

module.exports = { listFavorites, addFavorite, removeFavorite, rate, unrate, listComments, addComment, deleteComment };
