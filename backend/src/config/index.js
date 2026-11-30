// Az összes beállítás egy helyen. A program többi része ezt a fájlt használja,
// és sehol máshol nem olvas közvetlenül a process.env-ből.
const path = require('node:path');
const dotenv = require('dotenv');

// A backend/.env fájl betöltése (ha létezik). Tesztek alatt nem kötelező.
dotenv.config({ path: path.join(__dirname, '..', '..', '.env'), quiet: true });

const env = process.env.NODE_ENV || 'development';

const config = {
  env,
  isProduction: env === 'production',
  isTest: env === 'test',
  port: Number(process.env.PORT) || 3000,
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'recipehub',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'recipehub',
  },
  // A frontend mappa, amit a szerver statikus fájlként kiszolgál.
  frontendDir: path.join(__dirname, '..', '..', '..', 'frontend'),
};

module.exports = config;
