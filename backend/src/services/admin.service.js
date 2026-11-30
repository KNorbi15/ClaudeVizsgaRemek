const userModel = require('../models/user.model');
const sessionModel = require('../models/session.model');
const AppError = require('../utils/AppError');

async function listUsers() {
  return userModel.findAllForAdmin();
}

// Felhasználó letiltása / engedélyezése. Letiltáskor minden munkamenete megszűnik.
async function setUserActive(admin, userId, isActive) {
  if (admin.id === userId) {
    throw new AppError(400, 'CANNOT_MODIFY_SELF', 'Saját magadat nem tilthatod le.');
  }
  const updated = await userModel.setActive(userId, isActive);
  if (!updated) {
    throw new AppError(404, 'USER_NOT_FOUND', 'A felhasználó nem található.');
  }
  if (!isActive) {
    await sessionModel.removeAllForUser(userId);
  }
  return userModel.findById(userId);
}

module.exports = { listUsers, setUserActive };
