// Az integrációs tesztek külön adatbázist használnak, hogy ne írják felül
// a fejlesztés közben használt adatokat. A config betöltése előtt fut.
process.env.NODE_ENV = 'test';
process.env.DB_NAME = process.env.TEST_DB_NAME || 'recipehub_test';
