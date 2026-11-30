const service = require('../services/shoppingList.service');
const { sendSuccess } = require('../utils/response');

async function list(req, res) {
  sendSuccess(res, await service.listLists(req.user.id));
}

async function get(req, res) {
  sendSuccess(res, await service.getList(req.user.id, req.validated.id));
}

async function create(req, res) {
  sendSuccess(res, await service.createList(req.user.id, req.validated.name), 201);
}

async function fromRecipe(req, res) {
  const { list: shoppingList, created } = await service.addRecipeToList(req.user.id, req.validated);
  sendSuccess(res, shoppingList, created ? 201 : 200);
}

async function rename(req, res) {
  sendSuccess(res, await service.renameList(req.user.id, req.validated.id, req.validated.name));
}

async function remove(req, res) {
  await service.deleteList(req.user.id, req.validated.id);
  res.status(204).end();
}

async function addItem(req, res) {
  const { id, ...item } = req.validated;
  sendSuccess(res, await service.addItem(req.user.id, id, item), 201);
}

async function updateItem(req, res) {
  const { id, itemId, ...fields } = req.validated;
  sendSuccess(res, await service.updateItem(req.user.id, id, itemId, fields));
}

async function deleteItem(req, res) {
  await service.deleteItem(req.user.id, req.validated.id, req.validated.itemId);
  res.status(204).end();
}

async function clearChecked(req, res) {
  sendSuccess(res, await service.clearChecked(req.user.id, req.validated.id));
}

module.exports = { list, get, create, fromRecipe, rename, remove, addItem, updateItem, deleteItem, clearChecked };
