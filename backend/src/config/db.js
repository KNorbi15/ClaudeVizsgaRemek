// MySQL/MariaDB kapcsolat. Egy közös "pool"-t (kapcsolatkészletet) használunk:
// nem nyitunk minden kéréshez új kapcsolatot, hanem a készletből veszünk egyet.
const mysql = require('mysql2/promise');
const config = require('./index');

const pool = mysql.createPool({
  host: config.db.host,
  port: config.db.port,
  user: config.db.user,
  password: config.db.password,
  database: config.db.database,
  charset: 'utf8mb4',
  waitForConnections: true,
  connectionLimit: 10,
  // A DECIMAL mezők (pl. mennyiség) számként jöjjenek vissza, ne szövegként.
  decimalNumbers: true,
});

// Gyors ellenőrzés: elérhető-e az adatbázis. true/false-t ad vissza, nem dob hibát.
async function ping() {
  try {
    await pool.query('SELECT 1');
    return true;
  } catch {
    return false;
  }
}

module.exports = { pool, ping };
