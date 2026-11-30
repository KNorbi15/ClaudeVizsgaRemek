const userModel = require('../models/user.model');
const authService = require('./auth.service');
const AppError = require('../utils/AppError');

async function getOwnProfile(userId) {
  return userModel.findById(userId);
}

async function updateOwnProfile(userId, data) {
  await userModel.updateProfile(userId, data);
  return userModel.findById(userId);
}

async function getPublicProfile(id) {
  const profile = await userModel.findPublicProfile(id);
  if (!profile) {
    throw new AppError(404, 'USER_NOT_FOUND', 'A felhasználó nem található.');
  }
  return profile;
}

async function changePassword(userId, sessionToken, data) {
  await authService.changePassword(userId, sessionToken, data);
}

module.exports = { getOwnProfile, updateOwnProfile, getPublicProfile, changePassword };
