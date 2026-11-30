// Bevásárlólisták: létrehozás receptből (adagszám szerint átszámolva), tételek kipipálása.
const listModel = require('../models/shoppingList.model');
const recipeModel = require('../models/recipe.model');
const { pool, withTransaction } = require('../config/db');
const AppError = require('../utils/AppError');
const { scaleQuantity, roundQuantity } = require('../utils/portion');

// Más felhasználó listájára 404-et adunk (nem 403-at), így azt sem árulja el, hogy létezik.
async function getOwnedOrFail(listId, userId) {
  const list = await listModel.findOwned(listId, userId);
  if (!list) {
    throw new AppError(404, 'LIST_NOT_FOUND', 'A bevásárlólista nem található.');
  }
  return list;
}

async function listLists(userId) {
  return listModel.findAllByUser(userId);
}

async function getList(userId, listId) {
  return getOwnedOrFail(listId, userId);
}

async function createList(userId, name) {
  const id = await listModel.insertList(pool, userId, name);
  return getOwnedOrFail(id, userId);
}

// Egy recept hozzávalóinak felvétele: új listára, vagy egy meglévőhöz hozzáadva.
// Meglévő listánál az azonos alapanyag + mértékegység mennyiségei összeadódnak.
async function addRecipeToList(userId, { recipeId, servings, listId }) {
  const recipe = await recipeModel.findById(recipeId);
  if (!recipe) {
    throw new AppError(404, 'RECIPE_NOT_FOUND', 'A recept nem található.');
  }
  if (listId) {
    await getOwnedOrFail(listId, userId);
  }
  const ingredients = await recipeModel.findIngredients(recipeId);
  const targetServings = servings || recipe.servings;

  const resultListId = await withTransaction(async (conn) => {
    const id = listId || (await listModel.insertList(conn, userId, `${recipe.title} (${targetServings} adag)`));

    for (const ingredient of ingredients) {
      const quantity = scaleQuantity(ingredient.quantity, recipe.servings, targetServings);
      const existing = listId ? await listModel.findMergeableItem(conn, id, ingredient.id, ingredient.unit) : null;

      if (existing && existing.quantity !== null && quantity !== null) {
        await listModel.setItemQuantity(conn, existing.id, roundQuantity(existing.quantity + quantity));
      } else if (!existing) {
        await listModel.insertItem(conn, id, {
          ingredientId: ingredient.id,
          name: ingredient.name,
          quantity,
          unit: ingredient.unit,
        });
      }
    }
    return id;
  });

  return { list: await getOwnedOrFail(resultListId, userId), created: !listId };
}

async function renameList(userId, listId, name) {
  await getOwnedOrFail(listId, userId);
  await listModel.renameList(listId, name);
  return getOwnedOrFail(listId, userId);
}

async function deleteList(userId, listId) {
  await getOwnedOrFail(listId, userId);
  await listModel.removeList(listId);
}

async function addItem(userId, listId, item) {
  await getOwnedOrFail(listId, userId);
  await listModel.insertItem(pool, listId, item);
  return getOwnedOrFail(listId, userId);
}

async function updateItem(userId, listId, itemId, fields) {
  await getOwnedOrFail(listId, userId);
  const updated = await listModel.updateItem(listId, itemId, fields);
  if (!updated) {
    throw new AppError(404, 'ITEM_NOT_FOUND', 'A tétel nem található.');
  }
  return getOwnedOrFail(listId, userId);
}

async function deleteItem(userId, listId, itemId) {
  await getOwnedOrFail(listId, userId);
  if (!(await listModel.removeItem(listId, itemId))) {
    throw new AppError(404, 'ITEM_NOT_FOUND', 'A tétel nem található.');
  }
}

async function clearChecked(userId, listId) {
  await getOwnedOrFail(listId, userId);
  await listModel.removeCheckedItems(listId);
  return getOwnedOrFail(listId, userId);
}

module.exports = {
  listLists,
  getList,
  createList,
  addRecipeToList,
  renameList,
  deleteList,
  addItem,
  updateItem,
  deleteItem,
  clearChecked,
};
