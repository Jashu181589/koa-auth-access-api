const { after, before, describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { createAuthServer } = require('../src/server');

describe('Koa routes, protected profile, and admin access', () => {
  let authServer;
  let baseUrl;

  before(async () => {
    authServer = createAuthServer({
      securityConfig: {
        jwtSecret: 'test-only-profile-secret',
      },
    });
    const addr = await authServer.start(0);
    baseUrl = `http://127.0.0.1:${addr.port}`;
  });

  after(async () => {
    await authServer.stop();
  });

  async function issueTokenFor(username) {
    const res = await fetch(`${baseUrl}/auth/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username }),
    });
    const body = await res.json();
    return body.token;
  }

  it('GET /health returns 200 OK', async () => {
    const res = await fetch(`${baseUrl}/health`);
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.equal(body.status, 'ok');
    assert.equal(body.service, 'koa-auth-access-api');
  });

  it('GET /api/public returns 200 without authentication', async () => {
    const res = await fetch(`${baseUrl}/api/public`);
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.match(body.message, /Public endpoint/);
  });

  it('GET /api/profile returns authenticated user profile', async () => {
    const token = await issueTokenFor('alice');
    const res = await fetch(`${baseUrl}/api/profile`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.equal(body.user.username, 'alice');
    assert.equal(body.user.role, 'user');
  });

  it('GET /api/admin denies non-admin user with 403 and allows admin', async () => {
    const userToken = await issueTokenFor('alice');
    const denied = await fetch(`${baseUrl}/api/admin`, {
      headers: { Authorization: `Bearer ${userToken}` },
    });
    assert.equal(denied.status, 403);

    const adminToken = await issueTokenFor('admin');
    const allowed = await fetch(`${baseUrl}/api/admin`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const body = await allowed.json();
    assert.equal(allowed.status, 200);
    assert.equal(body.user.role, 'admin');
  });

  it('returns 404 for unknown routes', async () => {
    const res = await fetch(`${baseUrl}/api/does-not-exist`);
    const body = await res.json();

    assert.equal(res.status, 404);
    assert.equal(body.error.code, 'NOT_FOUND');
  });
});
