// Regisztráció, bejelentkezés, kijelentkezés, jelszócsere.
const bcrypt = require('bcrypt');
const config = require('../config');
const userModel = require('../models/user.model');
const sessionModel = require('../models/session.model');
const AppError = require('../utils/AppError');
const { generateToken, hashToken } = require('../utils/tokens');

// Ha nincs ilyen e-mail, akkor is lefuttatunk egy bcrypt összehasonlítást, hogy a válaszidőből
// ne lehessen kitalálni, létezik-e a fiók.
const DUMMY_HASH = '$2b$10$KKZa2vuK0Dd4XjdSNP7VyOFJ0fKe9QXViGYe1UVi.Pxm/ucGpM3Ei';

function translateDuplicate(error) {
  if (error.code !== 'ER_DUP_ENTRY') {
    return error;
  }
  const field = error.message.includes('uq_users_email') ? 'email' : 'username';
  const message = field === 'email' ? 'Ezzel az e-mail címmel már regisztráltak.' : 'Ez a felhasználónév már foglalt.';
  return new AppError(409, 'USER_EXISTS', message, [{ field, message }]);
}

// Új munkamenet: a böngésző a nyers tokent kapja, az adatbázisba a hash-e kerül.
async function createSession(userId) {
  const token = generateToken();
  const expiresAt = new Date(Date.now() + config.auth.sessionDays * 24 * 60 * 60 * 1000);
  await sessionModel.insert(hashToken(token), userId, expiresAt);
  return { token, expiresAt };
}

async function register({ username, email, password, displayName }) {
  const passwordHash = await bcrypt.hash(password, config.auth.bcryptRounds);
  let id;
  try {
    id = await userModel.insert({ username, email, passwordHash, displayName });
  } catch (error) {
    throw translateDuplicate(error);
  }
  const user = await userModel.findById(id);
  const session = await createSession(id);
  return { user, session };
}

async function login({ email, password }) {
  const found = await userModel.findCredentialsByEmail(email);
  const passwordOk = await bcrypt.compare(password, found ? found.passwordHash : DUMMY_HASH);

  if (!found || !passwordOk) {
    // Szándékosan nem mondjuk meg, hogy az e-mail vagy a jelszó volt-e rossz.
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Hibás e-mail cím vagy jelszó.');
  }
  if (!found.user.isActive) {
    throw new AppError(403, 'ACCOUNT_DISABLED', 'A fiókot az adminisztrátor letiltotta.');
  }

  await sessionModel.removeExpired();
  const session = await createSession(found.user.id);
  return { user: found.user, session };
}

async function logout(token) {
  if (token) {
    await sessionModel.remove(hashToken(token));
  }
}

async function getUserBySessionToken(token) {
  if (!token) {
    return null;
  }
  return sessionModel.findUserByTokenHash(hashToken(token));
}

async function changePassword(userId, currentToken, { currentPassword, newPassword }) {
  const hash = await userModel.findPasswordHash(userId);
  if (!(await bcrypt.compare(currentPassword, hash))) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Hibás bemeneti adatok.', [
      { field: 'currentPassword', message: 'A jelenlegi jelszó nem megfelelő.' },
    ]);
  }
  await userModel.updatePasswordHash(userId, await bcrypt.hash(newPassword, config.auth.bcryptRounds));
  // Biztonsági okból minden más eszközön kijelentkeztetjük a felhasználót.
  await sessionModel.removeAllForUser(userId, currentToken ? hashToken(currentToken) : null);
}

module.exports = { register, login, logout, getUserBySessionToken, changePassword };
