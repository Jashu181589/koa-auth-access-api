const { createHttpError } = require('../middleware/authentication');

const DEMO_USERS = [
  { id: 'user-101', username: 'alice', role: 'user' },
  { id: 'user-999', username: 'admin', role: 'admin' },
];

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk.toString('utf8');
    });
    req.on('end', () => {
      if (!raw.trim()) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch (error) {
        reject(createHttpError(400, 'INVALID_JSON', 'Request body must be valid JSON'));
      }
    });
    req.on('error', () => {
      reject(createHttpError(400, 'BODY_READ_ERROR', 'Failed to read request body'));
    });
  });
}

function createAuthRoutes(tokenService) {
  return async function authRoutes(ctx, next) {
    if (ctx.method === 'POST' && ctx.path === '/auth/token') {
      const body = await readJsonBody(ctx.req);
      const username = typeof body.username === 'string' ? body.username.trim() : '';

      if (!username) {
        throw createHttpError(400, 'MISSING_USERNAME', 'username is required');
      }

      const demoUser = DEMO_USERS.find((u) => u.username === username);
      if (!demoUser) {
        throw createHttpError(401, 'INVALID_CREDENTIALS', 'Unknown demo user');
      }

      const token = tokenService.issueToken(demoUser);
      const decoded = tokenService.decodeToken(token);

      ctx.status = 200;
      ctx.body = {
        token,
        tokenType: 'Bearer',
        user: demoUser,
        expiresAt: decoded && decoded.exp ? decoded.exp : null,
      };
      return;
    }

    await next();
  };
}

module.exports = {
  DEMO_USERS,
  createAuthRoutes,
};
