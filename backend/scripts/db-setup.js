// Adatbázis létrehozása / visszaállítása a database/schema.sql és seed.sql alapján.
// Használat (a backend mappában):
//   npm run db:reset                 séma + tesztadatok
//   npm run db:reset -- --no-seed    csak a séma
// A tesztek is ezt használják a tesztadatbázis (recipehub_test) visszaállításához.
// FIGYELEM: a meglévő RecipeHub táblákat törli!
const fs = require('node:fs/promises');
const path = require('node:path');
const mysql = require('mysql2/promise');
const config = require('../src/config');

const databaseDir = path.join(__dirname, '..', '..', 'database');

// Az SQL fájlokban a "recipehub" adatbázisnév szerepel; ha a .env mást ad meg
// (pl. a tesztadatbázist), arra cseréljük.
function useConfiguredDatabase(sql) {
  return sql
    .replace(/CREATE DATABASE IF NOT EXISTS recipehub\b/g, `CREATE DATABASE IF NOT EXISTS \`${config.db.database}\``)
    .replace(/USE recipehub;/g, `USE \`${config.db.database}\`;`);
}

async function runFile(connection, fileName) {
  const sql = await fs.readFile(path.join(databaseDir, fileName), 'utf8');
  await connection.query(useConfiguredDatabase(sql));
}

async function resetDatabase({ seed = true, log = () => {} } = {}) {
  // Adatbázis megadása nélkül csatlakozunk, mert lehet, hogy még nem létezik.
  const connection = await mysql.createConnection({
    host: config.db.host,
    port: config.db.port,
    user: config.db.user,
    password: config.db.password,
    charset: 'utf8mb4',
    multipleStatements: true, // csak ebben a szkriptben, az API-ban soha!
  });

  try {
    await runFile(connection, 'schema.sql');
    log('✔ schema.sql lefutott');
    if (seed) {
      await runFile(connection, 'seed.sql');
      log('✔ seed.sql lefutott');
    }
  } finally {
    await connection.end();
  }
}

module.exports = { resetDatabase };

// Csak akkor fut, ha közvetlenül indítjuk (npm run db:reset), nem ha egy teszt tölti be.
if (require.main === module) {
  const seed = !process.argv.includes('--no-seed');
  resetDatabase({ seed, log: console.log })
    .then(() => console.log(`Kész: "${config.db.database}" adatbázis (${config.db.host}:${config.db.port})`))
    .catch((error) => {
      console.error('Hiba az adatbázis beállítása közben:', error.message);
      process.exitCode = 1;
    });
}
