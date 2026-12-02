// Egységtesztek: a jogosultság-ellenőrző függvények adatbázis és HTTP szerver nélkül.
jest.mock('../src/db', () => ({}));
const { csakBejelentkezve, csakAdmin, modosithatja } = require('../src/middleware/jogosultsag');

// Egy middleware lefuttatása álkérésen: visszaadja, hogy továbbengedett-e, és milyen státuszt küldött.
function futtat(middleware, user) {
  const res = { statusz: null, status(kod) { this.statusz = kod; return this; }, json(body) { this.body = body; return this; } };
  const next = jest.fn();
  middleware({ user }, res, next);
  return { tovabbment: next.mock.calls.length === 1, statusz: res.statusz, kod: res.body?.error.code };
}

describe('csakBejelentkezve', () => {
  test('vendégnél 401-es hibát ad', () => {
    expect(futtat(csakBejelentkezve, null)).toEqual({ tovabbment: false, statusz: 401, kod: 'UNAUTHENTICATED' });
  });

  test('bejelentkezett felhasználót továbbenged', () => {
    expect(futtat(csakBejelentkezve, { id: 2, role: 'user' }).tovabbment).toBe(true);
  });
});

describe('csakAdmin', () => {
  test('vendégnél 401', () => {
    expect(futtat(csakAdmin, null).statusz).toBe(401);
  });

  test('normál felhasználónál 403', () => {
    expect(futtat(csakAdmin, { id: 2, role: 'user' })).toEqual({ tovabbment: false, statusz: 403, kod: 'FORBIDDEN' });
  });

  test('adminnál továbbenged', () => {
    expect(futtat(csakAdmin, { id: 1, role: 'admin' }).tovabbment).toBe(true);
  });
});

describe('modosithatja (recept / hozzászólás módosítási joga)', () => {
  test('a szerző módosíthatja', () => {
    expect(modosithatja({ id: 3, role: 'user' }, 3)).toBe(true);
  });

  test('más felhasználó nem', () => {
    expect(modosithatja({ id: 2, role: 'user' }, 3)).toBe(false);
  });

  test('az admin bárkiét', () => {
    expect(modosithatja({ id: 1, role: 'admin' }, 3)).toBe(true);
  });
});
