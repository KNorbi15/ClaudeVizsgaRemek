const categoryModel = require('../models/category.model');
const AppError = require('../utils/AppError');

function notFound() {
  return new AppError(404, 'CATEGORY_NOT_FOUND', 'A kategória nem található.');
}

// A MySQL hibakódjait érthető API-hibákra fordítjuk.
function translateDbError(error) {
  if (error.code === 'ER_DUP_ENTRY') {
    return new AppError(409, 'CATEGORY_EXISTS', 'Már létezik kategória ezzel a névvel vagy slug-gal.');
  }
  if (error.code === 'ER_ROW_IS_REFERENCED_2') {
    return new AppError(409, 'CATEGORY_IN_USE', 'A kategória nem törölhető, mert receptek tartoznak hozzá.');
  }
  return error;
}

async function listCategories() {
  return categoryModel.findAll();
}

async function createCategory(data) {
  try {
    const id = await categoryModel.insert(data);
    return categoryModel.findById(id);
  } catch (error) {
    throw translateDbError(error);
  }
}

async function updateCategory(id, data) {
  try {
    const updated = await categoryModel.update(id, data);
    if (!updated) {
      throw notFound();
    }
    return categoryModel.findById(id);
  } catch (error) {
    throw translateDbError(error);
  }
}

async function deleteCategory(id) {
  try {
    const deleted = await categoryModel.remove(id);
    if (!deleted) {
      throw notFound();
    }
  } catch (error) {
    throw translateDbError(error);
  }
}

module.exports = { listCategories, createCategory, updateCategory, deleteCategory };
