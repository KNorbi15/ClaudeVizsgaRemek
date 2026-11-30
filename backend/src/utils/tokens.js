const crypto = require('node:crypto');

// Kriptográfiailag biztonságos véletlen token (64 hexa karakter).
function generateToken() {
  return crypto.randomBytes(32).toString('hex');
}

// A munkamenet-tokent csak hash-elve tároljuk az adatbázisban.
function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

// Időzítéses támadás elleni összehasonlítás (mindig ugyanannyi ideig tart).
function safeEqual(a, b) {
  const bufferA = Buffer.from(String(a));
  const bufferB = Buffer.from(String(b));
  return bufferA.length === bufferB.length && crypto.timingSafeEqual(bufferA, bufferB);
}

module.exports = { generateToken, hashToken, safeEqual };
