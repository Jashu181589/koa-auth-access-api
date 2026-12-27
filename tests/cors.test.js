const { after, before, describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { createAuthServer } = require('../src/server');

describe('CORS middleware integration', () => {
  let authServer;
  let baseUrl;

  before(async () => {
    authServer = createAuthServer({
      securityConfig: {
        jwtSecret: 'test-only-cors-secret',
        allowedOrigins: ['https://allowed.example.com'],
      },
    });
    const addr = await authServer.start(0);
    baseUrl = `http://127.0.0.1:${addr.port}`;
  });

  after(async () => {
    await authServer.stop();
  });

  it('sets Access-Control-Allow-Origin for an allowed origin', async () => {
    const res = await fetch(`${baseUrl}/api/public`, {
      headers: { Origin: 'https://allowed.example.com' },
    });

    assert.equal(res.status, 200);
    assert.equal(res.headers.get('access-control-allow-origin'), 'https://allowed.example.com');
  });

  it('omits Access-Control-Allow-Origin for a disallowed origin', async () => {
    const res = await fetch(`${baseUrl}/api/public`, {
      headers: { Origin: 'https://evil.example.com' },
    });

    assert.equal(res.status, 200);
    assert.equal(res.headers.get('access-control-allow-origin'), null);
  });

  it('handles OPTIONS preflight requests with configured methods and headers', async () => {
    const res = await fetch(`${baseUrl}/api/profile`, {
      method: 'OPTIONS',
      headers: {
        Origin: 'https://allowed.example.com',
        'Access-Control-Request-Method': 'GET',
        'Access-Control-Request-Headers': 'Authorization',
      },
    });

    assert.equal(res.status, 204);
    assert.equal(res.headers.get('access-control-allow-origin'), 'https://allowed.example.com');
    assert.match(res.headers.get('access-control-allow-methods') || '', /GET/);
    assert.match(res.headers.get('access-control-allow-headers') || '', /Authorization/);
  });
});
