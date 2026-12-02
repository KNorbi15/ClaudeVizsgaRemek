// Az adagkalkulátor egységtesztjei (tiszta függvény, adatbázis nélkül).
const { adagSzamolas, kerekites } = require('../src/segedek');

describe('adagSzamolas', () => {
  test('felére csökkentés: 600 g 6 adagról 3 adagra = 300 g', () => {
    expect(adagSzamolas(600, 6, 3)).toBe(300);
  });

  test('növelés: 2 db 4 adagról 6 adagra = 3 db', () => {
    expect(adagSzamolas(2, 4, 6)).toBe(3);
  });

  test('ugyanannyi adag: nem változik', () => {
    expect(adagSzamolas(250, 4, 4)).toBe(250);
  });

  test('"ízlés szerint" (null) mennyiség null marad', () => {
    expect(adagSzamolas(null, 4, 8)).toBeNull();
  });

  test('a végtelen tizedes törteket kerekíti', () => {
    expect(adagSzamolas(1, 3, 1)).toBe(0.33);
    expect(adagSzamolas(500, 3, 1)).toBe(167);
  });
});

describe('kerekites', () => {
  test.each([
    [0.333333, 0.33],
    [12.345, 12.3],
    [466.6667, 467],
    [10, 10],
  ])('%p → %p', (input, expected) => {
    expect(kerekites(input)).toBe(expected);
  });
});
