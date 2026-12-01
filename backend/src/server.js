// Belépési pont: elindítja a HTTP szervert.
const app = require('./app');
const config = require('./config');
const { checkDatabase } = require('./config/db');

app.listen(config.port, async () => {
  console.log(`RecipeHub szerver fut: http://localhost:${config.port} (${config.env})`);

  // Induláskori ellenőrzés: ha az adatbázissal gond van, azonnal szólunk a konzolon.
  const problem = await checkDatabase();
  if (problem) {
    console.warn(`\n⚠  FIGYELEM: ${problem}\n`);
  } else {
    console.log(`Adatbázis rendben: "${config.db.database}" (${config.db.host}:${config.db.port})`);
  }
});
