// CSRF (Cross-Site Request Forgery) elleni védelem, "double submit cookie" módszerrel.
//
// A probléma: ha a felhasználó be van jelentkezve, egy másik (rosszindulatú) oldal
// is küldhet kérést a nevében, mert a böngésző a cookie-t automatikusan elküldi.
// A megoldás: adunk egy véletlen CSRF tokent egy JavaScriptből olvasható cookie-ban.
// A saját frontendünk ezt kiolvassa, és az X-CSRF-Token fejlécben visszaküldi.
// Idegen oldal a cookie-t nem tudja kiolvasni, így a fejlécet sem tudja beállítani.
const config = require('../config');
const AppError = require('../utils/AppError');
const { generateToken, safeEqual } = require('../utils/tokens');

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

function csrfCookieOptions() {
  return {
    httpOnly: false, // a frontend JavaScriptnek olvasnia kell
    sameSite: 'lax',
    secure: config.isProduction,
    path: '/',
  };
}

// Ha még nincs CSRF cookie, létrehozunk egyet.
function ensureCsrfCookie(req, res, next) {
  let token = req.cookies?.[config.auth.csrfCookie];
  if (!token) {
    token = generateToken();
    res.cookie(config.auth.csrfCookie, token, csrfCookieOptions());
  }
  req.csrfToken = token;
  next();
}

// Adatot módosító kéréseknél (POST, PUT, PATCH, DELETE) a fejlécnek egyeznie kell a cookie-val.
function verifyCsrf(req, res, next) {
  if (SAFE_METHODS.has(req.method)) {
    return next();
  }
  const cookieToken = req.cookies?.[config.auth.csrfCookie];
  const headerToken = req.get('X-CSRF-Token');
  if (!cookieToken || !headerToken || !safeEqual(cookieToken, headerToken)) {
    return next(new AppError(403, 'CSRF_INVALID', 'Érvénytelen vagy hiányzó biztonsági token. Frissítsd az oldalt!'));
  }
  next();
}

module.exports = { ensureCsrfCookie, verifyCsrf };
