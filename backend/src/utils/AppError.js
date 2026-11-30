// Saját hibaosztály: a kódban bárhol eldobható, és a hibakezelő middleware
// ebből tudja, milyen HTTP státuszkóddal és üzenettel válaszoljon.
class AppError extends Error {
  /**
   * @param {number} statusCode HTTP státuszkód (pl. 400, 404)
   * @param {string} code Gépi feldolgozásra szánt hibakód (pl. 'NOT_FOUND')
   * @param {string} message Felhasználónak szóló üzenet
   * @param {object} [details] Opcionális részletek (pl. validációs hibák listája)
   */
  constructor(statusCode, code, message, details) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

module.exports = AppError;
