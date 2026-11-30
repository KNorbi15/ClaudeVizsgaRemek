// Receptekkel kapcsolatos üzleti logika: jogosultság, létezés-ellenőrzés,
// tranzakciók. HTTP-ről és SQL-ről itt nem tudunk, azt a controller és a model intézi.
const recipeModel = require('../models/recipe.model');
const categoryModel = require('../models/category.model');
const { withTransaction } = require('../config/db');
const AppError = require('../utils/AppError');
const socialService = require('./social.service');
const { scaleQuantity } = require('../utils/portion');

const DEFAULT_LIMIT = 12;

function notFound() {
  return new AppError(404, 'RECIPE_NOT_FOUND', 'A recept nem található.');
}

// Receptet a szerzője és az admin módosíthat / törölhet.
function canModify(user, ownerId) {
  return user.role === 'admin' || user.id === ownerId;
}

async function ensureCategoryExists(categoryId) {
  if (!(await categoryModel.exists(categoryId))) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Hibás bemeneti adatok.', [
      { field: 'categoryId', message: 'A megadott kategória nem létezik.' },
    ]);
  }
}

async function listRecipes(query) {
  const page = query.page || 1;
  const limit = query.limit || DEFAULT_LIMIT;

  const { items, total } = await recipeModel.findAll({
    filters: {
      q: query.q,
      categoryId: query.category,
      difficulty: query.difficulty,
      maxTime: query.maxTime,
      authorId: query.author,
    },
    sort: query.sort,
    limit,
    offset: (page - 1) * limit,
  });

  return {
    items,
    pagination: {
      page,
      limit,
      totalItems: total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

// A viewer a bejelentkezett felhasználó (vagy null): neki a saját állapotát is visszaadjuk
// (kedvenc-e, hány csillagot adott), hogy a frontend ezt jelölni tudja.
// A servings megadásával a hozzávalók mennyisége át van számolva (adagkalkulátor).
async function getRecipe(id, viewer = null, servings = null) {
  const recipe = await recipeModel.findById(id);
  if (!recipe) {
    throw notFound();
  }
  const ingredients = await recipeModel.findIngredients(id);
  const targetServings = servings || recipe.servings;
  recipe.scaledServings = targetServings;
  recipe.ingredients = ingredients.map((ingredient) => ({
    ...ingredient,
    quantity: scaleQuantity(ingredient.quantity, recipe.servings, targetServings),
  }));
  recipe.viewer = viewer ? await socialService.viewerState(viewer.id, id) : null;
  return recipe;
}

const MAX_INGREDIENT_RESULTS = 24;

async function findByIngredients(ingredientIds) {
  return recipeModel.findByIngredients(ingredientIds, MAX_INGREDIENT_RESULTS);
}

async function createRecipe(user, data) {
  await ensureCategoryExists(data.categoryId);

  // A recept és a hozzávalói együtt jönnek létre: ha bármelyik hibás, semmi sem mentődik.
  const id = await withTransaction(async (conn) => {
    const newId = await recipeModel.insert(conn, user.id, data);
    await recipeModel.replaceIngredients(conn, newId, data.ingredients);
    return newId;
  });

  return getRecipe(id, user);
}

async function updateRecipe(user, id, data) {
  const ownerId = await recipeModel.findOwnerId(id);
  if (ownerId === null) {
    throw notFound();
  }
  if (!canModify(user, ownerId)) {
    throw new AppError(403, 'FORBIDDEN', 'Csak a saját receptedet módosíthatod.');
  }
  await ensureCategoryExists(data.categoryId);

  await withTransaction(async (conn) => {
    await recipeModel.update(conn, id, data);
    await recipeModel.replaceIngredients(conn, id, data.ingredients);
  });

  return getRecipe(id, user);
}

async function deleteRecipe(user, id) {
  const ownerId = await recipeModel.findOwnerId(id);
  if (ownerId === null) {
    throw notFound();
  }
  if (!canModify(user, ownerId)) {
    throw new AppError(403, 'FORBIDDEN', 'Csak a saját receptedet törölheted.');
  }
  await recipeModel.remove(id);
}

module.exports = { listRecipes, getRecipe, findByIngredients, createRecipe, updateRecipe, deleteRecipe, canModify };
