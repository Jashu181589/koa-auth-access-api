async function errorHandler(ctx, next) {
  try {
    await next();
  } catch (error) {
    const status = error && Number.isInteger(error.status) ? error.status : 500;
    ctx.status = status;
    ctx.body = {
      error: {
        status,
        code: (error && error.code) || (status >= 500 ? 'INTERNAL_ERROR' : 'REQUEST_ERROR'),
        message: status >= 500 ? 'Internal server error' : error.message,
      },
    };
  }
}

module.exports = {
  errorHandler,
};
