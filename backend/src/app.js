// Az Express alkalmazás összeállítása. Külön van a server.js-től, hogy a tesztek
// (Supertest) a szerver elindítása nélkül is tudják használni.
const path = require('node:path');
const express = require('express');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');

const config = require('./config');
const betoltFelhasznalo = require('./middleware/felhasznalo');
const { nemTalalhato, hibakezelo } = require('./middleware/hibakezelo');

const app = express();

// Biztonsági HTTP fejlécek (pl. csak a saját szkriptjeink futhatnak – XSS ellen).
// Képet a felhasználók https:// címről is megadhatnak a receptekhez.
app.use(helmet({ contentSecurityPolicy: { directives: { 'img-src': ["'self'", 'data:', 'https:'] } } }));

// A JSON kéréstörzs feldolgozása (legfeljebb 100 kB), és a cookie-k beolvasása.
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());

// Minden API kérésnél betöltjük a bejelentkezett felhasználót (req.user).
app.use('/api', betoltFelhasznalo);

// Az API útvonalai. Minden témának saját router fájlja van a routes mappában.
app.use('/api/health', require('./routes/allapot'));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/felhasznalok'));
app.use('/api/recipes', require('./routes/receptek'));
app.use('/api/categories', require('./routes/kategoriak'));
app.use('/api/ingredients', require('./routes/alapanyagok'));
app.use('/api/favorites', require('./routes/kedvencek'));
app.use('/api/comments', require('./routes/hozzaszolasok'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/shopping-list', require('./routes/bevasarlolista'));

// Ismeretlen /api/... útvonal: JSON 404 (nem a weboldal HTML-je).
app.use('/api', nemTalalhato);

// A weboldal (frontend mappa) fájljainak kiszolgálása ugyanarról a szerverről.
app.use(express.static(config.frontendDir));

// Nem létező oldal: magyar nyelvű 404-es oldal. A hibakezelő a legvégén van.
app.use((req, res) => {
  res.status(404).sendFile(path.join(config.frontendDir, '404.html'));
});
app.use(hibakezelo);

module.exports = app;
