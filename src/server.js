const http = require('node:http');
const cors = require('cors');
const { createApp } = require('./app');

function createAuthServer(options = {}) {
  const { app, securityConfig, tokenService } = createApp(options);
  const koaCallback = app.callback();

  const corsMiddleware = cors({
    origin(origin, callback) {
      if (!origin || securityConfig.allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(null, false);
    },
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  const server = http.createServer((req, res) => {
    corsMiddleware(req, res, (err) => {
      if (err) {
        res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: { status: 500, message: 'CORS middleware error' } }));
        return;
      }
      koaCallback(req, res);
    });
  });

  function start(port = Number(process.env.PORT) || 3000) {
    return new Promise((resolve) => {
      server.listen(port, '127.0.0.1', () => {
        resolve(server.address());
      });
    });
  }

  function stop() {
    return new Promise((resolve) => {
      server.close(() => resolve());
    });
  }

  return {
    server,
    app,
    securityConfig,
    tokenService,
    start,
    stop,
  };
}

if (require.main === module) {
  const instance = createAuthServer();
  instance.start().then((addr) => {
    console.log(`koa-auth-access-api listening on port ${addr.port}`);
  });
}

module.exports = {
  createAuthServer,
};
