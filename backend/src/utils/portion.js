// Adagkalkulátor: a hozzávaló mennyiségét átszámolja más adagszámra.
// Példa: 600 g hús 6 adaghoz → 3 adaghoz 300 g.
// A "ízlés szerint" (null) mennyiség null marad.
function scaleQuantity(quantity, fromServings, toServings) {
  if (quantity === null || quantity === undefined) {
    return null;
  }
  const scaled = (quantity * toServings) / fromServings;
  return roundQuantity(scaled);
}

// Kerekítés úgy, hogy olvasható maradjon: kis mennyiségnél 2 tizedes,
// közepesnél 1 tizedes, nagynál egész szám (pl. 0.33 tk, 12.5 dkg, 467 g).
function roundQuantity(value) {
  if (value < 10) {
    return Math.round(value * 100) / 100;
  }
  if (value < 100) {
    return Math.round(value * 10) / 10;
  }
  return Math.round(value);
}

module.exports = { scaleQuantity, roundQuantity };
