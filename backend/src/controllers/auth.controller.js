const config = require('../config');
const authService = require('../services/auth.service');
const { sendSuccess } = require('../utils/response');

// A munkamenet cookie beállításai:
// - httpOnly: JavaScriptből nem olvasható (XSS esetén sem lopható el)
// - sameSite 'lax': idegen oldalról indított POST kéréshez nem küldi el a böngésző
// - secure: éles környezetben csak HTTPS-en megy át
function sessionCookieOptions(expiresAt) {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: config.isProduction,
    path: '/',
    expires: expiresAt,
  };
}

function setSessionCookie(res, session) {
  res.cookie(config.auth.sessionCookie, session.token, sessionCookieOptions(session.expiresAt));
}

// GET /api/auth/csrf – a frontend innen is lekérheti a CSRF tokent (a cookie mellett).
function csrf(req, res) {
  sendSuccess(res, { csrfToken: req.csrfToken });
}

async function register(req, res) {
  const { user, session } = await authService.register(req.validated);
  setSessionCookie(res, session);
  sendSuccess(res, user, 201);
}

async function login(req, res) {
  const { user, session } = await authService.login(req.validated);
  setSessionCookie(res, session);
  sendSuccess(res, user);
}

async function logout(req, res) {
  await authService.logout(req.sessionToken);
  res.clearCookie(config.auth.sessionCookie, { path: '/' });
  res.status(204).end();
}

function me(req, res) {
  sendSuccess(res, req.user);
}

module.exports = { csrf, register, login, logout, me };
