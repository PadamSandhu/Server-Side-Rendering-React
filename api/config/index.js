const crypto = require('crypto');
require('dotenv').config();

let ephemeralDevKey = null;

function getEphemeralDevKey() {
  if (!ephemeralDevKey) {
    ephemeralDevKey = crypto.randomBytes(32).toString('hex');
  }
  return ephemeralDevKey;
}

function buildConfig(overrides = {}) {
  const env = overrides.env || process.env.NODE_ENV || 'development';
  const rawCookieKey =
    overrides.cookieKey !== undefined
      ? overrides.cookieKey
      : process.env.COOKIE_KEY || '';
  const mongoURI =
    overrides.mongoURI !== undefined
      ? overrides.mongoURI
      : process.env.MONGO_URI || '';

  if (env === 'production') {
    if (!rawCookieKey || rawCookieKey.length < 16) {
      throw new Error('COOKIE_KEY must be at least 16 characters in production');
    }
    if (!mongoURI) {
      throw new Error('MONGO_URI is required in production');
    }
  }

  return {
    env,
    port: Number(overrides.port || process.env.API_PORT || 5000),
    clientOrigin:
      overrides.clientOrigin ||
      process.env.CLIENT_ORIGIN ||
      'http://localhost:3000',
    mongoURI,
    cookieKey: rawCookieKey || getEphemeralDevKey(),
    googleClientID:
      overrides.googleClientID !== undefined
        ? overrides.googleClientID
        : process.env.GOOGLE_CLIENT_ID || '',
    googleClientSecret:
      overrides.googleClientSecret !== undefined
        ? overrides.googleClientSecret
        : process.env.GOOGLE_CLIENT_SECRET || '',
    oauthCallbackURL:
      overrides.oauthCallbackURL ||
      process.env.OAUTH_CALLBACK_URL ||
      '/api/auth/google/callback'
  };
}

module.exports = {
  buildConfig
};
