const mongoose = require('mongoose');
const { buildConfig } = require('./config');
const { createApiApp } = require('./app');

async function startApiServer(overrides = {}) {
  const config = buildConfig(overrides);

  if (config.mongoURI) {
    await mongoose.connect(config.mongoURI, {
      useNewUrlParser: true
    });
  }

  const app = createApiApp({ config });
  const server = app.listen(config.port);

  const shutdown = () => {
    server.close(() => {
      if (mongoose.connection.readyState !== 0) {
        mongoose.connection.close(false, () => process.exit(0));
      } else {
        process.exit(0);
      }
    });
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);

  return server;
}

if (require.main === module) {
  startApiServer().catch(error => {
    process.stderr.write(`Failed to start API server: ${error.message}\n`);
    process.exit(1);
  });
}

module.exports = {
  createApiApp,
  startApiServer
};
