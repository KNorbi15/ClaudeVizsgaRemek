// Az adagkalkulátor egységtesztjei (tiszta függvény, adatbázis nélkül).
const { scaleQuantity, roundQuantity } = require('../src/utils/portion');

describe('scaleQuantity', () => {
  test('felére csökkentés: 600 g 6 adagról 3 adagra = 300 g', () => {
    expect(scaleQuantity(600, 6, 3)).toBe(300);
  });

  test('növelés: 2 db 4 adagról 6 adagra = 3 db', () => {
    expect(scaleQuantity(2, 4, 6)).toBe(3);
  });

  test('ugyanannyi adag: nem változik', () => {
    expect(scaleQuantity(250, 4, 4)).toBe(250);
  });

  test('"ízlés szerint" (null) mennyiség null marad', () => {
    expect(scaleQuantity(null, 4, 8)).toBeNull();
  });

  test('a végtelen tizedes törteket kerekíti', () => {
    expect(scaleQuantity(1, 3, 1)).toBe(0.33);
    expect(scaleQuantity(500, 3, 1)).toBe(167);
  });
});

describe('roundQuantity', () => {
  test.each([
    [0.333333, 0.33],
    [12.345, 12.3],
    [466.6667, 467],
    [10, 10],
  ])('%p → %p', (input, expected) => {
    expect(roundQuantity(input)).toBe(expected);
  });
});
