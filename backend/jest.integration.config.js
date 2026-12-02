// Az adatbázist igénylő tesztek beállításai (npm run test:db).
// A tesztek egymás után futnak (maxWorkers: 1), mert ugyanazt az adatbázist használják.
module.exports = {
  testEnvironment: 'node',
  testMatch: ['<rootDir>/tests/integration/**/*.test.js'],
  setupFiles: ['<rootDir>/tests/integration/setup-env.js'],
  maxWorkers: 1,
};
