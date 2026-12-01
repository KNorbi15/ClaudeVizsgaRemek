const ingredientService = require('../services/ingredient.service');
const { sendSuccess } = require('../utils/response');

async function search(req, res) {
  sendSuccess(res, await ingredientService.searchIngredients(req.validated));
}

// 201, ha új alapanyag jött létre; 200, ha ilyen nevű már volt (azt adjuk vissza).
async function create(req, res) {
  const { ingredient, created } = await ingredientService.createIngredient(req.validated.name);
  sendSuccess(res, ingredient, created ? 201 : 200);
}

module.exports = { search, create };
