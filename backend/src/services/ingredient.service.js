const ingredientModel = require('../models/ingredient.model');

const DEFAULT_LIMIT = 20;

async function searchIngredients({ q, limit }) {
  return ingredientModel.search(q, limit || DEFAULT_LIMIT);
}

// Ha már létezik ilyen nevű alapanyag, nem hozunk létre másodikat (a név egyedi),
// hanem a meglévőt adjuk vissza. Így két felhasználó sem tud duplikátumot csinálni.
async function createIngredient(name) {
  const existing = await ingredientModel.findByName(name);
  if (existing) {
    return { ingredient: existing, created: false };
  }
  const id = await ingredientModel.insert(name);
  return { ingredient: { id, name }, created: true };
}

module.exports = { searchIngredients, createIngredient };
