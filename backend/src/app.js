// Az Express alkalmazás összeállítása. Külön van a server.js-től, hogy a tesztek
// (Supertest) port megnyitása nélkül tudják használni.
const express = require('express');
const helmet = require('helmet');
const config = require('./config');
const apiRoutes = require('./routes');
const currentUser = require('./middleware/currentUser');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// Biztonsági HTTP fejlécek (pl. Content-Security-Policy, X-Content-Type-Options).
app.use(helmet());

// A JSON kéréstörzs feldolgozása, legfeljebb 100 kB méretig.
app.use(express.json({ limit: '100kb' }));

// A bejelentkezett felhasználó betöltése a req.user mezőbe (4. szakasztól valódi).
app.use(currentUser);

// REST API
app.use('/api', apiRoutes);

// Frontend: a statikus HTML/CSS/JS fájlok kiszolgálása ugyanarról a szerverről,
// így nincs szükség CORS beállításra.
app.use(express.static(config.frontendDir));

// Minden más: 404, majd a központi hibakezelő.
app.use(notFound);
app.use(errorHandler);

module.exports = app;
