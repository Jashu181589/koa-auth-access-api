const { after, before, describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { createAuthServer } = require('../src/server');

describe('JWT authentication and token endpoint', () => {
  let authServer;
  let baseUrl;

  before(async () => {
    authServer = createAuthServer({
      securityConfig: {
        jwtSecret: 'test-only-secret-key',
        tokenExpiresIn: '1h',
      },
    });
    const addr = await authServer.start(0);
    baseUrl = `http://127.0.0.1:${addr.port}`;
  });

  after(async () => {
    await authServer.stop();
  });

  it('POST /auth/token issues a valid JWT for a demo user', async () => {
    const res = await fetch(`${baseUrl}/auth/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'alice' }),
    });
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.equal(body.tokenType, 'Bearer');
    assert.ok(typeof body.token === 'string' && body.token.split('.').length === 3);

    const verified = authServer.tokenService.verifyToken(body.token);
    assert.equal(verified.username, 'alice');
    assert.equal(verified.role, 'user');
  });

  it('POST /auth/token rejects unknown users with 401', async () => {
    const res = await fetch(`${baseUrl}/auth/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'unknown-user' }),
    });
    const body = await res.json();

    assert.equal(res.status, 401);
    assert.equal(body.error.code, 'INVALID_CREDENTIALS');
  });

  it('rejects missing authorization header with 401', async () => {
    const res = await fetch(`${baseUrl}/api/profile`);
    const body = await res.json();

    assert.equal(res.status, 401);
    assert.equal(body.error.code, 'MISSING_AUTHORIZATION');
  });

  it('rejects malformed bearer token with 401', async () => {
    const res = await fetch(`${baseUrl}/api/profile`, {
      headers: { Authorization: 'Basic abc123' },
    });
    const body = await res.json();

    assert.equal(res.status, 401);
    assert.equal(body.error.code, 'MALFORMED_TOKEN');
  });

  it('rejects invalid JWT token with 401', async () => {
    const res = await fetch(`${baseUrl}/api/profile`, {
      headers: { Authorization: 'Bearer not.a.valid.jwt' },
    });
    const body = await res.json();

    assert.equal(res.status, 401);
    assert.equal(body.error.code, 'INVALID_TOKEN');
  });

  it('rejects expired JWT token with 401 TOKEN_EXPIRED', async () => {
    const expiredToken = authServer.tokenService.issueToken(
      { id: 'user-101', username: 'alice', role: 'user' },
      { expiresIn: -10 }
    );

    const res = await fetch(`${baseUrl}/api/profile`, {
      headers: { Authorization: `Bearer ${expiredToken}` },
    });
    const body = await res.json();

    assert.equal(res.status, 401);
    assert.equal(body.error.code, 'TOKEN_EXPIRED');
  });
});
