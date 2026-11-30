const ingredientService = require('../services/ingredient.service');
const { sendSuccess } = require('../utils/response');

async function search(req, res) {
  sendSuccess(res, await ingredientService.searchIngredients(req.validated));
}

module.exports = { search };
