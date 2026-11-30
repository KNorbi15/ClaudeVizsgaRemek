// Adatbázis létrehozása / visszaállítása a database/schema.sql és seed.sql alapján.
// Használat (a backend mappában):
//   npm run db:reset                 séma + tesztadatok + bemutató receptek képekkel
//   npm run db:reset -- --no-demo    séma + csak az alap tesztadatok (seed.sql)
//   npm run db:reset -- --no-seed    csak a séma
// A tesztek is ezt használják a tesztadatbázis (recipehub_test) visszaállításához,
// de a bemutató recepteket nem töltik be, hogy kiszámítható adatokon fussanak.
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

async function resetDatabase({ seed = true, demo = false, log = () => {} } = {}) {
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
      if (demo) {
        await runFile(connection, 'seed-receptek.sql');
        log('✔ seed-receptek.sql lefutott (bemutató receptek)');
      }
    }
  } finally {
    await connection.end();
  }
}

module.exports = { resetDatabase };

// Csak akkor fut, ha közvetlenül indítjuk (npm run db:reset), nem ha egy teszt tölti be.
if (require.main === module) {
  const seed = !process.argv.includes('--no-seed');
  const demo = !process.argv.includes('--no-demo');
  resetDatabase({ seed, demo, log: console.log })
    .then(() => console.log(`Kész: "${config.db.database}" adatbázis (${config.db.host}:${config.db.port})`))
    .catch((error) => {
      console.error('Hiba az adatbázis beállítása közben:', error.message);
      process.exitCode = 1;
    });
}
