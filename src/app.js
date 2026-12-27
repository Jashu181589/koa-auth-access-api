const Koa = require('koa');
const { getSecurityConfig } = require('./config/securityConfig');
const { createTokenService } = require('./services/tokenService');
const { errorHandler } = require('./middleware/errorHandler');
const { createAuthMiddleware } = require('./middleware/authentication');
const { createAuthRoutes } = require('./routes/authRoutes');
const { createProfileRoutes } = require('./routes/profileRoutes');

function createApp(options = {}) {
  const securityConfig = getSecurityConfig(options.securityConfig);
  const tokenService = createTokenService(securityConfig);
  const authenticate = createAuthMiddleware(tokenService);

  const app = new Koa();

  app.use(errorHandler);
  app.use(createAuthRoutes(tokenService));
  app.use(createProfileRoutes(authenticate));

  app.use(async (ctx) => {
    ctx.status = 404;
    ctx.body = {
      error: {
        status: 404,
        code: 'NOT_FOUND',
        message: `Route ${ctx.method} ${ctx.path} not found`,
      },
    };
  });

  return {
    app,
    securityConfig,
    tokenService,
  };
}

module.exports = {
  createApp,
};
