const userService = require('../services/user.service');
const { sendSuccess } = require('../utils/response');

async function getMe(req, res) {
  sendSuccess(res, await userService.getOwnProfile(req.user.id));
}

async function updateMe(req, res) {
  sendSuccess(res, await userService.updateOwnProfile(req.user.id, req.validated));
}

async function changePassword(req, res) {
  await userService.changePassword(req.user.id, req.sessionToken, req.validated);
  res.status(204).end();
}

async function getById(req, res) {
  sendSuccess(res, await userService.getPublicProfile(req.validated.id));
}

module.exports = { getMe, updateMe, changePassword, getById };
