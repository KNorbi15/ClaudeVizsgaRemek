// Egységtesztek: a jogosultság-ellenőrző függvények adatbázis és HTTP szerver nélkül.
const { requireAuth, requireRole } = require('../src/middleware/auth');
const { canModify } = require('../src/services/recipe.service');

jest.mock('../src/config/db', () => ({}));

function run(middleware, user) {
  const next = jest.fn();
  middleware({ user }, {}, next);
  return next.mock.calls[0][0]; // a next()-nek átadott hiba (vagy undefined)
}

describe('requireAuth', () => {
  test('vendégnél 401-es hibát ad tovább', () => {
    expect(run(requireAuth, null)).toMatchObject({ statusCode: 401, code: 'UNAUTHENTICATED' });
  });

  test('bejelentkezett felhasználót továbbenged', () => {
    expect(run(requireAuth, { id: 2, role: 'user' })).toBeUndefined();
  });
});

describe("requireRole('admin')", () => {
  const adminOnly = requireRole('admin');

  test('vendégnél 401', () => {
    expect(run(adminOnly, null)).toMatchObject({ statusCode: 401 });
  });

  test('normál felhasználónál 403', () => {
    expect(run(adminOnly, { id: 2, role: 'user' })).toMatchObject({ statusCode: 403, code: 'FORBIDDEN' });
  });

  test('adminnál továbbenged', () => {
    expect(run(adminOnly, { id: 1, role: 'admin' })).toBeUndefined();
  });
});

describe('canModify (recept módosítási joga)', () => {
  test('a szerző módosíthatja', () => {
    expect(canModify({ id: 3, role: 'user' }, 3)).toBe(true);
  });

  test('más felhasználó nem', () => {
    expect(canModify({ id: 2, role: 'user' }, 3)).toBe(false);
  });

  test('az admin bárkiét', () => {
    expect(canModify({ id: 1, role: 'admin' }, 3)).toBe(true);
  });
});
