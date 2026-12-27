const { requireRole } = require('../middleware/authentication');

function createProfileRoutes(authenticate) {
  const requireAdmin = requireRole('admin');

  return async function profileRoutes(ctx, next) {
    if (ctx.method === 'GET' && ctx.path === '/health') {
      ctx.status = 200;
      ctx.body = {
        status: 'ok',
        service: 'koa-auth-access-api',
        timestamp: new Date().toISOString(),
      };
      return;
    }

    if (ctx.method === 'GET' && ctx.path === '/api/public') {
      ctx.status = 200;
      ctx.body = {
        message: 'Public endpoint accessible without authentication',
      };
      return;
    }

    if (ctx.method === 'GET' && ctx.path === '/api/profile') {
      await authenticate(ctx, async () => {
        ctx.status = 200;
        ctx.body = {
          user: ctx.state.user,
        };
      });
      return;
    }

    if (ctx.method === 'GET' && ctx.path === '/api/admin') {
      await authenticate(ctx, async () => {
        await requireAdmin(ctx, async () => {
          ctx.status = 200;
          ctx.body = {
            message: 'Administrative access granted',
            user: ctx.state.user,
          };
        });
      });
      return;
    }

    await next();
  };
}

module.exports = {
  createProfileRoutes,
};
