const jwt = require('jsonwebtoken');

function createTokenService(securityConfig) {
  function issueToken(user, options = {}) {
    const payload = {
      sub: user.id,
      username: user.username,
      role: user.role,
    };

    return jwt.sign(payload, securityConfig.jwtSecret, {
      expiresIn: options.expiresIn || securityConfig.tokenExpiresIn,
    });
  }

  function verifyToken(token) {
    return jwt.verify(token, securityConfig.jwtSecret);
  }

  function decodeToken(token) {
    return jwt.decode(token);
  }

  return {
    issueToken,
    verifyToken,
    decodeToken,
  };
}

module.exports = {
  createTokenService,
};
