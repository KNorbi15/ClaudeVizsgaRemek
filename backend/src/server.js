// Belépési pont: elindítja a HTTP szervert.
const app = require('./app');
const config = require('./config');

app.listen(config.port, () => {
  console.log(`RecipeHub szerver fut: http://localhost:${config.port} (${config.env})`);
});
