// Kis segédfüggvények, amelyeket több útvonal-fájl is használ.
const crypto = require('node:crypto');

// Egységes hibaválasz: { success: false, error: { code, message, details } }
// Használat:  return hiba(res, 404, 'RECIPE_NOT_FOUND', 'A recept nem található.');
function hiba(res, statusz, kod, uzenet, reszletek) {
  const error = { code: kod, message: uzenet };
  if (reszletek) {
    error.details = reszletek;
  }
  return res.status(statusz).json({ success: false, error });
}

// Lapozáshoz: az oldalszám és a darabszám a kérés query részéből (?page=2&limit=12).
function lapozas(query, alapLimit) {
  const page = Number(query.page) || 1;
  const limit = Number(query.limit) || alapLimit;
  return { page, limit, offset: (page - 1) * limit };
}

// A válaszba kerülő lapozási adatok.
function lapozasiAdatok(page, limit, osszes) {
  return { page, limit, totalItems: osszes, totalPages: Math.ceil(osszes / limit) };
}

// Adagkalkulátor: a mennyiséget átszámolja más adagszámra.
// Példa: 600 g hús 6 adaghoz → 3 adaghoz 300 g. Az „ízlés szerint” (null) null marad.
function adagSzamolas(mennyiseg, eredetiAdag, ujAdag) {
  if (mennyiseg === null || mennyiseg === undefined) {
    return null;
  }
  return kerekites((mennyiseg * ujAdag) / eredetiAdag);
}

// Olvasható kerekítés: 10 alatt 2 tizedes, 100 alatt 1 tizedes, felette egész szám.
function kerekites(ertek) {
  if (ertek < 10) {
    return Math.round(ertek * 100) / 100;
  }
  if (ertek < 100) {
    return Math.round(ertek * 10) / 10;
  }
  return Math.round(ertek);
}

// LIKE keresésnél a % és _ jelentése „bármi”. Ezeket levédjük, hogy a beírt szöveg szó szerint számítson.
function likeVedelem(szoveg) {
  return szoveg.replace(/[\\%_]/g, '\\$&');
}

// Véletlen munkamenet-azonosító (token) a bejelentkezéshez.
function ujToken() {
  return crypto.randomBytes(32).toString('hex');
}

// Az adatbázisba csak a token hash-e kerül, így egy adatbázis-szivárgásból sem lehet belépni.
function tokenHash(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

// A felhasználó adatai a válaszhoz (a jelszó hash-e soha nem kerül ki!).
function felhasznaloObjektum(sor) {
  return {
    id: sor.id,
    username: sor.username,
    email: sor.email,
    displayName: sor.display_name,
    bio: sor.bio,
    avatarUrl: sor.avatar_url,
    role: sor.role,
    isActive: Boolean(sor.is_active),
    createdAt: sor.created_at,
  };
}

module.exports = { felhasznaloObjektum, hiba, lapozas, lapozasiAdatok, adagSzamolas, kerekites, likeVedelem, ujToken, tokenHash };
