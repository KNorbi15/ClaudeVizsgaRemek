// Az összes teszt (egység + adatbázis) együtt, kódlefedettségi jelentéssel (npm run test:coverage).
// A HTML jelentés a coverage/ mappába kerül (nincs verziókezelve).
const integration = require('./jest.integration.config');

module.exports = {
  ...integration,
  testMatch: ['<rootDir>/tests/**/*.test.js'],
  collectCoverage: true,
  collectCoverageFrom: ['src/**/*.js', '!src/server.js'],
  coverageReporters: ['text-summary', 'text', 'html'],
};
