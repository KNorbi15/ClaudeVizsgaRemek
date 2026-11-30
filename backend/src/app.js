// Az Express alkalmazás összeállítása. Külön van a server.js-től, hogy a tesztek
// (Supertest) port megnyitása nélkül tudják használni.
const express = require('express');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const config = require('./config');
const apiRoutes = require('./routes');
const currentUser = require('./middleware/currentUser');
const { ensureCsrfCookie, verifyCsrf } = require('./middleware/csrf');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// Biztonsági HTTP fejlécek (pl. Content-Security-Policy, X-Content-Type-Options).
// A Content-Security-Policy csak a saját szkriptjeinket engedi futtatni (XSS ellen);
// képet a felhasználók https:// címről is megadhatnak a receptekhez.
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: { 'img-src': ["'self'", 'data:', 'https:'] },
    },
  })
);

// A JSON kéréstörzs feldolgozása, legfeljebb 100 kB méretig.
app.use(express.json({ limit: '100kb' }));

// Cookie-k beolvasása (munkamenet és CSRF token).
app.use(cookieParser());

// CSRF védelem: token cookie kiosztása, és ellenőrzés minden adatmódosító API kérésnél.
app.use(ensureCsrfCookie);
app.use('/api', verifyCsrf);

// A bejelentkezett felhasználó betöltése a req.user mezőbe.
app.use('/api', currentUser);

// REST API
app.use('/api', apiRoutes);

// Frontend: a statikus HTML/CSS/JS fájlok kiszolgálása ugyanarról a szerverről,
// így nincs szükség CORS beállításra.
app.use(express.static(config.frontendDir));

// Minden más: 404, majd a központi hibakezelő.
app.use(notFound);
app.use(errorHandler);

module.exports = app;
