function getSecurityConfig(overrides = {}) {
  const jwtSecret =
    overrides.jwtSecret ||
    process.env.JWT_SECRET ||
    'dev-only-jwt-secret-key-change-me';

  const tokenExpiresIn =
    overrides.tokenExpiresIn || process.env.JWT_EXPIRES_IN || '1h';

  let allowedOrigins = ['http://localhost:3000', 'https://client.example.com'];
  if (Array.isArray(overrides.allowedOrigins)) {
    allowedOrigins = overrides.allowedOrigins;
  } else if (process.env.ALLOWED_ORIGINS) {
    allowedOrigins = process.env.ALLOWED_ORIGINS.split(',')
      .map((origin) => origin.trim())
      .filter(Boolean);
  }

  return {
    jwtSecret,
    tokenExpiresIn,
    allowedOrigins,
  };
}

module.exports = {
  getSecurityConfig,
};
