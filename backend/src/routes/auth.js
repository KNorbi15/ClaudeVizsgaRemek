// /api/auth – regisztráció, bejelentkezés, kijelentkezés.
//
// Hogyan működik a bejelentkezés?
// 1. Sikeres belépéskor készítünk egy véletlen tokent (munkamenet-azonosító).
// 2. A token hash-ét a users tábla session_token mezőjébe mentjük, a tokent pedig cookie-ban kapja meg a böngésző.
//    Egy felhasználónak egyszerre egy munkamenete van: új belépéskor a régi érvénytelen lesz.
// 3. A böngésző minden kérésnél visszaküldi a cookie-t, a felhasznalo.js middleware ebből tudja,
//    ki van bejelentkezve.
const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');

const config = require('../config');
const { pool } = require('../db');
const { hiba, ujToken, tokenHash, felhasznaloObjektum } = require('../segedek');
const probalkozasKorlat = require('../middleware/korlat');
const { registerValidation, loginValidation } = require('../validation/auth');

const korlat = probalkozasKorlat();

// Ha nincs ilyen e-mail, akkor is lefuttatunk egy jelszó-összehasonlítást, hogy a válaszidőből
// ne lehessen kitalálni, létezik-e a fiók.
const ALJELSZO_HASH = '$2b$10$KKZa2vuK0Dd4XjdSNP7VyOFJ0fKe9QXViGYe1UVi.Pxm/ucGpM3Ei';

// Új munkamenet létrehozása és a cookie beállítása (a jelszócsere is ezt használja).
// A cookie beállításai:
// - httpOnly: JavaScriptből nem olvasható, így XSS esetén sem lopható el
// - sameSite 'strict': más weboldalról indított kéréshez a böngésző nem küldi el (CSRF ellen)
// - secure: éles (HTTPS) környezetben csak titkosított kapcsolaton megy át
async function bejelentkeztet(res, userId) {
  const token = ujToken();
  const lejarat = new Date(Date.now() + config.auth.sessionDays * 24 * 60 * 60 * 1000);
  await pool.query('UPDATE users SET session_token = ?, session_expires = ? WHERE id = ?', [tokenHash(token), lejarat, userId]);
  res.cookie(config.auth.sessionCookie, token, {
    httpOnly: true,
    sameSite: 'strict',
    secure: config.isProduction,
    path: '/',
    expires: lejarat,
  });
}

// POST /api/auth/register
router.post('/register', korlat, registerValidation, async (req, res) => {
  const { username, email, password, displayName } = req.body;
  const jelszoHash = await bcrypt.hash(password, config.auth.bcryptRounds);

  let eredmeny;
  try {
    [eredmeny] = await pool.query(
      'INSERT INTO users (username, email, password_hash, display_name) VALUES (?, ?, ?, ?)',
      [username, email, jelszoHash, displayName || null]
    );
  } catch (err) {
    // A felhasználónév és az e-mail egyedi (UNIQUE) az adatbázisban.
    if (err.code === 'ER_DUP_ENTRY') {
      const mezo = err.message.includes('uq_users_email') ? 'email' : 'username';
      const uzenet = mezo === 'email' ? 'Ezzel az e-mail címmel már regisztráltak.' : 'Ez a felhasználónév már foglalt.';
      return hiba(res, 409, 'USER_EXISTS', uzenet, [{ field: mezo, message: uzenet }]);
    }
    throw err;
  }

  await bejelentkeztet(res, eredmeny.insertId);
  const [sorok] = await pool.query('SELECT * FROM users WHERE id = ?', [eredmeny.insertId]);
  res.status(201).json({ success: true, data: felhasznaloObjektum(sorok[0]) });
});

// POST /api/auth/login
router.post('/login', korlat, loginValidation, async (req, res) => {
  const [sorok] = await pool.query('SELECT * FROM users WHERE email = ?', [req.body.email]);
  const felhasznalo = sorok[0];
  const jelszoJo = await bcrypt.compare(req.body.password, felhasznalo ? felhasznalo.password_hash : ALJELSZO_HASH);

  if (!felhasznalo || !jelszoJo) {
    // Szándékosan nem mondjuk meg, hogy az e-mail vagy a jelszó volt-e rossz.
    return hiba(res, 401, 'INVALID_CREDENTIALS', 'Hibás e-mail cím vagy jelszó.');
  }
  if (!felhasznalo.is_active) {
    return hiba(res, 403, 'ACCOUNT_DISABLED', 'A fiókot az adminisztrátor letiltotta.');
  }

  await bejelentkeztet(res, felhasznalo.id);
  res.json({ success: true, data: felhasznaloObjektum(felhasznalo) });
});

// POST /api/auth/logout – a munkamenet törlése az adatbázisból és a cookie törlése
router.post('/logout', async (req, res) => {
  const token = req.cookies[config.auth.sessionCookie];
  if (token) {
    await pool.query('UPDATE users SET session_token = NULL, session_expires = NULL WHERE session_token = ?', [tokenHash(token)]);
  }
  res.clearCookie(config.auth.sessionCookie, { path: '/' });
  res.status(204).end();
});

// GET /api/auth/me – ki van bejelentkezve? Vendégnek is 200-at ad (data: null),
// így a frontend hiba nélkül eldöntheti, mit mutasson.
router.get('/me', (req, res) => {
  res.json({ success: true, data: req.user });
});

module.exports = router;
