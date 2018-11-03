const express = require('express');
const cookieSession = require('cookie-session');
const cors = require('cors');
const mongoose = require('mongoose');
const { buildConfig } = require('./config');
const User = require('./models/User');
const {
  createMemoryUserStore,
  createMongooseUserStore
} = require('./services/userStore');
const { createPassportService } = require('./services/passport');
const registerAuthRoutes = require('./routes/authRoutes');
const registerUserRoutes = require('./routes/userRoutes');

const SESSION_COOKIE_NAME = 'ssr_session';

function createApiApp(options = {}) {
  const config = buildConfig(options.config);
  const useMongoose =
    !options.userStore &&
    !options.useMemoryStore &&
    mongoose.connection.readyState === 1;

  const userStore =
    options.userStore ||
    (useMongoose
      ? createMongooseUserStore(User, options.seedData)
      : createMemoryUserStore(options.seedData));

  const authService = createPassportService(config, userStore);
  const app = express();

  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use((req, res, next) => {
    res.set('X-Content-Type-Options', 'nosniff');
    res.set('X-Frame-Options', 'DENY');
    next();
  });

  app.use(
    cors({
      origin: config.clientOrigin,
      credentials: true
    })
  );
  app.use(express.json({ limit: '16kb' }));
  app.use(
    cookieSession({
      name: SESSION_COOKIE_NAME,
      maxAge: 30 * 24 * 60 * 60 * 1000,
      keys: [config.cookieKey],
      httpOnly: true,
      sameSite: 'lax',
      secure: config.env === 'production'
    })
  );
  app.use(authService.passport.initialize());
  app.use(authService.passport.session());

  app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  registerAuthRoutes(app, authService);
  registerUserRoutes(app, { userStore });

  app.use((req, res) => {
    res.status(404).json({ error: 'Resource not found' });
  });

  app.use((err, req, res, next) => {
    const status = err.statusCode || err.status || 500;
    const message =
      status >= 500 ? 'Internal server error' : err.message || 'Request failed';
    res.status(status).json({ error: message });
  });

  return app;
}

module.exports = {
  SESSION_COOKIE_NAME,
  createApiApp
};
