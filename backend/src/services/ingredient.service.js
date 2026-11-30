const ingredientModel = require('../models/ingredient.model');

const DEFAULT_LIMIT = 20;

async function searchIngredients({ q, limit }) {
  return ingredientModel.search(q, limit || DEFAULT_LIMIT);
}

module.exports = { searchIngredients };
