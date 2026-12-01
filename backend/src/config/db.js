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

// Több lekérdezés egy tranzakcióban: vagy mind sikerül, vagy egyik sem.
// A callback egy kapcsolatot kap, azon kell futtatni a lekérdezéseket.
async function withTransaction(callback) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const result = await callback(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

// Induláskor ellenőrizzük, hogy az adatbázis elérhető-e, és megvan-e mind a 11 tábla.
// Hibát nem dob, csak egy szöveges figyelmeztetést ad vissza (vagy null-t, ha minden rendben).
const REQUIRED_TABLES = ['users', 'sessions', 'categories', 'recipes', 'ingredients', 'recipe_ingredients',
  'favorites', 'ratings', 'comments', 'shopping_lists', 'shopping_list_items'];

async function checkDatabase() {
  try {
    const [rows] = await pool.query(
      'SELECT table_name AS name FROM information_schema.tables WHERE table_schema = DATABASE()'
    );
    const existing = rows.map((row) => row.name.toLowerCase());
    const missing = REQUIRED_TABLES.filter((table) => !existing.includes(table));
    if (missing.length > 0) {
      return `Hiányzó táblák: ${missing.join(', ')}. Futtasd a backend mappában: npm run db:reset`;
    }
    return null;
  } catch (error) {
    if (error.code === 'ER_BAD_DB_ERROR') {
      return `A(z) "${config.db.database}" adatbázis még nem létezik. Futtasd a backend mappában: npm run db:reset`;
    }
    return `Az adatbázis nem érhető el (${error.code || error.message}). Fut a MySQL (XAMPP)? Jók a backend/.env beállításai?`;
  }
}

module.exports = { pool, ping, withTransaction, checkDatabase };
