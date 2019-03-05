const assert = require('assert');
const request = require('supertest');
const Keygrip = require('keygrip');
const { buildConfig } = require('../api/config');
const { createApiApp, SESSION_COOKIE_NAME } = require('../api/app');

const TEST_COOKIE_KEY = 'test-api-session-signing-secret-key';

function createSignedSessionCookie(userId, cookieKey = TEST_COOKIE_KEY) {
  const payload = Buffer.from(
    JSON.stringify({ passport: { user: String(userId) } })
  ).toString('base64');
  const sig = new Keygrip([cookieKey]).sign(
    `${SESSION_COOKIE_NAME}=${payload}`
  );
  return `${SESSION_COOKIE_NAME}=${payload}; ${SESSION_COOKIE_NAME}.sig=${sig}`;
}

describe('API Service', () => {
  let app;

  beforeEach(() => {
    app = createApiApp({
      useMemoryStore: true,
      config: {
        env: 'test',
        cookieKey: TEST_COOKIE_KEY,
        googleClientID: '',
        googleClientSecret: ''
      },
      seedData: {
        accounts: [
          {
            id: '101',
            googleId: 'google-oauth-101',
            displayName: 'Padam Sandhu',
            role: 'admin'
          }
        ]
      }
    });
  });

  it('enforces required secrets in production configuration', () => {
    assert.throws(
      () => buildConfig({ env: 'production', cookieKey: 'short', mongoURI: 'mongodb://localhost/db' }),
      /COOKIE_KEY/
    );
    assert.throws(
      () =>
        buildConfig({
          env: 'production',
          cookieKey: 'production-secret-at-least-16-chars',
          mongoURI: ''
        }),
      /MONGO_URI/
    );
  });

  it('responds to health check with hardened headers', async () => {
    const res = await request(app).get('/health').expect(200);

    assert.deepStrictEqual(res.body, { status: 'ok' });
    assert.strictEqual(res.headers['x-content-type-options'], 'nosniff');
    assert.strictEqual(res.headers['x-frame-options'], 'DENY');
    assert.strictEqual(res.headers['x-powered-by'], undefined);
  });

  it('returns the public user directory from GET /users', async () => {
    const res = await request(app).get('/users').expect(200);

    assert.strictEqual(Array.isArray(res.body), true);
    assert.strictEqual(res.body.length, 5);
    assert.strictEqual(res.body[0].name, 'Leanne Graham');
  });

  it('returns null for GET /current_user when unauthenticated or given a tampered cookie', async () => {
    const anonRes = await request(app).get('/current_user').expect(200);
    assert.strictEqual(anonRes.body, null);
    assert.strictEqual(anonRes.headers['cache-control'], 'no-store');

    const tamperedCookie = `${SESSION_COOKIE_NAME}=eyJwYXNzcG9ydCI6eyJ1c2VyIjoiMTAxIn19; ${SESSION_COOKIE_NAME}.sig=invalid`;
    const tamperedRes = await request(app)
      .get('/current_user')
      .set('Cookie', tamperedCookie)
      .expect(200);
    assert.strictEqual(tamperedRes.body, null);
  });

  it('deserializes authenticated user session from signed cookie on GET /current_user', async () => {
    const cookie = createSignedSessionCookie('101');
    const res = await request(app)
      .get('/current_user')
      .set('Cookie', cookie)
      .expect(200);

    assert.deepStrictEqual(res.body, {
      id: '101',
      googleId: 'google-oauth-101',
      displayName: 'Padam Sandhu',
      role: 'admin'
    });
  });

  it('blocks unauthenticated access to GET /admins with 401 and permits authenticated sessions', async () => {
    const denied = await request(app).get('/admins').expect(401);
    assert.deepStrictEqual(denied.body, { error: 'Authentication required' });

    const cookie = createSignedSessionCookie('101');
    const allowed = await request(app)
      .get('/admins')
      .set('Cookie', cookie)
      .expect(200);

    assert.strictEqual(Array.isArray(allowed.body), true);
    assert.strictEqual(allowed.body.length, 5);
    assert.strictEqual(allowed.body[0].name, 'Kurtis Weissnat');
    assert.strictEqual(allowed.headers['cache-control'], 'private, no-store');
  });

  it('clears session cookie and redirects to / on GET /logout', async () => {
    const cookie = createSignedSessionCookie('101');
    const res = await request(app)
      .get('/logout')
      .set('Cookie', cookie)
      .expect(302);

    assert.strictEqual(res.headers.location, '/');
    const setCookies = (res.headers['set-cookie'] || []).join('; ');
    assert.strictEqual(setCookies.includes(`${SESSION_COOKIE_NAME}=;`), true);
  });

  it('returns 503 when Google OAuth is unconfigured and redirects when configured', async () => {
    const unconfigured = await request(app).get('/auth/google').expect(503);
    assert.deepStrictEqual(unconfigured.body, {
      error: 'Google OAuth is not configured'
    });

    const oauthApp = createApiApp({
      useMemoryStore: true,
      config: {
        env: 'test',
        cookieKey: TEST_COOKIE_KEY,
        googleClientID: 'oauth-client-id.apps.googleusercontent.com',
        googleClientSecret: 'oauth-client-secret'
      }
    });

    const redirectRes = await request(oauthApp).get('/auth/google').expect(302);
    assert.strictEqual(
      redirectRes.headers.location.includes('accounts.google.com'),
      true
    );
  });

  it('returns JSON 404 for unknown API endpoints', async () => {
    const res = await request(app).get('/unknown-endpoint').expect(404);
    assert.deepStrictEqual(res.body, { error: 'Resource not found' });
  });
});
