const categoryService = require('../services/category.service');
const { sendSuccess } = require('../utils/response');

async function list(req, res) {
  sendSuccess(res, await categoryService.listCategories());
}

async function create(req, res) {
  const category = await categoryService.createCategory(req.validated);
  res.location(`/api/categories/${category.id}`);
  sendSuccess(res, category, 201);
}

async function update(req, res) {
  const { id, ...data } = req.validated;
  sendSuccess(res, await categoryService.updateCategory(id, data));
}

async function remove(req, res) {
  await categoryService.deleteCategory(req.validated.id);
  res.status(204).end();
}

module.exports = { list, create, update, remove };
