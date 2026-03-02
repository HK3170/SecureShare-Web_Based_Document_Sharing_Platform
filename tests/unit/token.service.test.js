const crypto = require('crypto');

// Test token generation (pure function, no DB)
describe('Token Generation', () => {
  test('generates a 64-character hex string', () => {
    const token = crypto.randomBytes(32).toString('hex');
    expect(token).toHaveLength(64);
    expect(/^[0-9a-f]+$/.test(token)).toBe(true);
  });

  test('two tokens are always different (random)', () => {
    const t1 = crypto.randomBytes(32).toString('hex');
    const t2 = crypto.randomBytes(32).toString('hex');
    expect(t1).not.toBe(t2);
  });

  test('token has 256-bit entropy', () => {
    // 32 bytes = 256 bits
    const raw = crypto.randomBytes(32);
    expect(raw.length).toBe(32);
  });
});

// Test token status logic
describe('Token Status Logic', () => {
  const getStatus = (token) => {
    const now = new Date();
    if (token.revoked) return 'revoked';
    if (now > new Date(token.expiresAt)) return 'expired';
    if (token.maxViews > 0 && token.viewsUsed >= token.maxViews) return 'limit';
    return 'active';
  };

  test('active token returns active', () => {
    const t = { revoked: false, expiresAt: new Date(Date.now() + 3600000), maxViews: 0, viewsUsed: 0 };
    expect(getStatus(t)).toBe('active');
  });

  test('revoked token returns revoked', () => {
    const t = { revoked: true, expiresAt: new Date(Date.now() + 3600000), maxViews: 0, viewsUsed: 0 };
    expect(getStatus(t)).toBe('revoked');
  });

  test('past expiresAt returns expired', () => {
    const t = { revoked: false, expiresAt: new Date(Date.now() - 1000), maxViews: 0, viewsUsed: 0 };
    expect(getStatus(t)).toBe('expired');
  });

  test('view limit reached returns limit', () => {
    const t = { revoked: false, expiresAt: new Date(Date.now() + 3600000), maxViews: 3, viewsUsed: 3 };
    expect(getStatus(t)).toBe('limit');
  });

  test('within view limit stays active', () => {
    const t = { revoked: false, expiresAt: new Date(Date.now() + 3600000), maxViews: 3, viewsUsed: 2 };
    expect(getStatus(t)).toBe('active');
  });

  test('unlimited views (maxViews=0) stays active', () => {
    const t = { revoked: false, expiresAt: new Date(Date.now() + 3600000), maxViews: 0, viewsUsed: 999 };
    expect(getStatus(t)).toBe('active');
  });
});
