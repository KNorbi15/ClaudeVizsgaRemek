const adminService = require('../services/admin.service');
const { sendSuccess } = require('../utils/response');

async function listUsers(req, res) {
  sendSuccess(res, await adminService.listUsers());
}

async function setUserActive(req, res) {
  sendSuccess(res, await adminService.setUserActive(req.user, req.validated.id, req.validated.isActive));
}

module.exports = { listUsers, setUserActive };
