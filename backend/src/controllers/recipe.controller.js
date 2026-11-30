// HTTP réteg: a már validált adatot (req.validated) átadja a service-nek,
// és a megfelelő státuszkóddal visszaküldi az eredményt.
const recipeService = require('../services/recipe.service');
const { sendSuccess } = require('../utils/response');

async function list(req, res) {
  sendSuccess(res, await recipeService.listRecipes(req.validated));
}

async function getById(req, res) {
  sendSuccess(res, await recipeService.getRecipe(req.validated.id, req.user, req.validated.servings));
}

async function byIngredients(req, res) {
  sendSuccess(res, await recipeService.findByIngredients(req.validated.ids));
}

async function create(req, res) {
  const recipe = await recipeService.createRecipe(req.user, req.validated);
  res.location(`/api/recipes/${recipe.id}`);
  sendSuccess(res, recipe, 201);
}

async function update(req, res) {
  const { id, ...data } = req.validated;
  sendSuccess(res, await recipeService.updateRecipe(req.user, id, data));
}

async function remove(req, res) {
  await recipeService.deleteRecipe(req.user, req.validated.id);
  res.status(204).end();
}

module.exports = { list, getById, byIngredients, create, update, remove };
