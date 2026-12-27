function createHttpError(status, code, message) {
  const err = new Error(message);
  err.status = status;
  err.code = code;
  return err;
}

function createAuthMiddleware(tokenService) {
  return async function authenticate(ctx, next) {
    const authHeader = ctx.headers && ctx.headers.authorization;
    if (!authHeader) {
      throw createHttpError(401, 'MISSING_AUTHORIZATION', 'Authorization header is required');
    }

    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer' || !parts[1].trim()) {
      throw createHttpError(
        401,
        'MALFORMED_TOKEN',
        'Authorization header must use Bearer <token> format'
      );
    }

    const token = parts[1].trim();
    try {
      const claims = tokenService.verifyToken(token);
      ctx.state.user = {
        id: claims.sub,
        username: claims.username,
        role: claims.role,
      };
    } catch (error) {
      if (error && error.name === 'TokenExpiredError') {
        throw createHttpError(401, 'TOKEN_EXPIRED', 'JWT token has expired');
      }
      throw createHttpError(401, 'INVALID_TOKEN', 'Invalid JWT token');
    }

    await next();
  };
}

function requireRole(role) {
  return async function authorizeRole(ctx, next) {
    if (!ctx.state.user || ctx.state.user.role !== role) {
      throw createHttpError(403, 'FORBIDDEN', `Role "${role}" is required`);
    }
    await next();
  };
}

module.exports = {
  createHttpError,
  createAuthMiddleware,
  requireRole,
};
