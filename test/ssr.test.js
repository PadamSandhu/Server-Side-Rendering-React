import assert from 'assert';
import React from 'react';
import { Redirect } from 'react-router-dom';
import request from 'supertest';
import Keygrip from 'keygrip';
import { createApiApp, SESSION_COOKIE_NAME } from '../api/app';
import { createSsrApp } from '../server/src/app';

const TEST_COOKIE_KEY = 'test-ssr-proxy-session-secret-key';

function createSignedSessionCookie(userId, cookieKey = TEST_COOKIE_KEY) {
  const payload = Buffer.from(
    JSON.stringify({ passport: { user: String(userId) } })
  ).toString('base64');
  const sig = new Keygrip([cookieKey]).sign(
    `${SESSION_COOKIE_NAME}=${payload}`
  );
  return `${SESSION_COOKIE_NAME}=${payload}; ${SESSION_COOKIE_NAME}.sig=${sig}`;
}

function extractInitialState(html) {
  const match = html.match(/window\.INITIAL_STATE = (.*?);<\/script>/);
  assert.ok(match, 'Expected window.INITIAL_STATE assignment in SSR HTML');
  return JSON.parse(match[1]);
}

describe('Universal React + Redux SSR Server', () => {
  let apiServer;
  let apiBaseUrl;
  let ssrApp;

  before(done => {
    const apiApp = createApiApp({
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
            id: '42',
            googleId: 'google-42',
            displayName: 'Padam Sandhu',
            role: 'admin'
          }
        ]
      }
    });

    apiServer = apiApp.listen(0, '127.0.0.1', () => {
      const { port } = apiServer.address();
      apiBaseUrl = `http://127.0.0.1:${port}`;
      ssrApp = createSsrApp({ apiBaseUrl });
      done();
    });
  });

  after(done => {
    if (apiServer) {
      apiServer.close(done);
    } else {
      done();
    }
  });

  it('renders complete SSR HTML and Helmet metadata on GET /', async () => {
    const res = await request(ssrApp).get('/').expect(200);

    assert.strictEqual(res.headers['content-type'].includes('text/html'), true);
    assert.strictEqual(res.text.includes('<!DOCTYPE html>'), true);
    assert.strictEqual(res.text.includes('Universal React Application'), true);
    assert.strictEqual(res.text.includes('>Login<'), true);
    assert.strictEqual(res.text.includes('React SSR</title>'), true);
    assert.strictEqual(
      res.text.includes('<script src="/bundle.js" defer></script>'),
      true
    );

    const state = extractInitialState(res.text);
    assert.strictEqual(state.auth, false);
  });

  it('preloads Redux store data via route loadData before rendering GET /users', async () => {
    const res = await request(ssrApp).get('/users').expect(200);

    assert.strictEqual(res.text.includes('Leanne Graham'), true);
    assert.strictEqual(res.text.includes('Chelsey Dietrich'), true);
    assert.strictEqual(res.text.includes('5 Users Loaded</title>'), true);

    const state = extractInitialState(res.text);
    assert.strictEqual(state.users.length, 5);
    assert.strictEqual(state.users[0].name, 'Leanne Graham');
  });

  it('isolates upstream loadData rejections so a failing endpoint does not crash SSR rendering', async () => {
    const faultyApiClient = {
      async get(url) {
        if (url === '/current_user') {
          return {
            data: {
              id: '42',
              displayName: 'Padam Sandhu',
              role: 'admin'
            }
          };
        }
        if (url === '/users') {
          throw new Error('Upstream /users service timeout');
        }
        return { data: [] };
      }
    };

    const resilientApp = createSsrApp({ apiClient: faultyApiClient });
    const res = await request(resilientApp).get('/users').expect(200);

    assert.strictEqual(res.text.includes('Users Directory'), true);
    assert.strictEqual(res.text.includes('>Logout<'), true);
    assert.strictEqual(res.text.includes('0 Users Loaded</title>'), true);

    const state = extractInitialState(res.text);
    assert.deepStrictEqual(state.users, []);
    assert.strictEqual(state.auth.id, '42');
  });

  it('escapes </script> XSS payloads in window.INITIAL_STATE and rendered markup', async () => {
    const maliciousPayload = '</script><script>alert("xss-breakout")</script>';
    const xssApiClient = {
      async get(url) {
        if (url === '/users') {
          return {
            data: [
              { id: 1, name: maliciousPayload },
              { id: 2, name: 'Ervin Howell' }
            ]
          };
        }
        return { data: null };
      }
    };

    const xssProtectedApp = createSsrApp({ apiClient: xssApiClient });
    const res = await request(xssProtectedApp).get('/users').expect(200);

    assert.strictEqual(res.text.includes(maliciousPayload), false);
    assert.strictEqual(
      res.text.includes('\\u003C\\u002Fscript\\u003E\\u003Cscript\\u003E'),
      true
    );
    assert.strictEqual(
      res.text.includes('&lt;/script&gt;&lt;script&gt;alert(&quot;xss-breakout&quot;)&lt;/script&gt;'),
      true
    );

    const state = extractInitialState(res.text);
    assert.strictEqual(state.users[0].name, maliciousPayload);
  });

  it('propagates StaticRouter context.notFound to HTTP 404 on unknown routes', async () => {
    const res = await request(ssrApp).get('/does-not-exist').expect(404);

    assert.strictEqual(res.text.includes('Route not found.'), true);
    assert.strictEqual(res.text.includes('404 - Page Not Found</title>'), true);

    await request(ssrApp).get('/users/nested-unknown').expect(404);
  });

  it('propagates requireAuth Redirect to HTTP 302 for unauthenticated GET /admins', async () => {
    const res = await request(ssrApp).get('/admins').expect(302);
    assert.strictEqual(res.headers.location, '/');
  });

  it('propagates permanent HTTP 301 redirects when staticContext.status is 301', async () => {
    const LegacyRoute = ({ staticContext = {} }) => {
      staticContext.status = 301;
      return <Redirect to="/users" />;
    };

    const customRedirectApp = createSsrApp({
      apiBaseUrl,
      routes: [
        {
          path: '/legacy-users',
          exact: true,
          component: LegacyRoute
        }
      ]
    });

    const res = await request(customRedirectApp)
      .get('/legacy-users')
      .expect(301);
    assert.strictEqual(res.headers.location, '/users');
  });

  it('forwards session cookies during SSR loadData and renders protected GET /admins when authenticated', async () => {
    const cookie = createSignedSessionCookie('42');
    const res = await request(ssrApp)
      .get('/admins')
      .set('Cookie', cookie)
      .expect(200);

    assert.strictEqual(res.text.includes('Protected List of Admins'), true);
    assert.strictEqual(res.text.includes('Kurtis Weissnat'), true);
    assert.strictEqual(res.text.includes('>Logout<'), true);

    const state = extractInitialState(res.text);
    assert.strictEqual(state.auth.id, '42');
    assert.strictEqual(state.admins.length, 5);
  });

  it('proxies client /api requests with cookies to the upstream API service', async () => {
    const cookie = createSignedSessionCookie('42');

    const unauthProxy = await request(ssrApp).get('/api/admins').expect(401);
    assert.deepStrictEqual(unauthProxy.body, {
      error: 'Authentication required'
    });

    const authProxy = await request(ssrApp)
      .get('/api/admins')
      .set('Cookie', cookie)
      .expect(200);

    assert.strictEqual(Array.isArray(authProxy.body), true);
    assert.strictEqual(authProxy.body.length, 5);
    assert.strictEqual(authProxy.body[0].name, 'Kurtis Weissnat');
  });
});
