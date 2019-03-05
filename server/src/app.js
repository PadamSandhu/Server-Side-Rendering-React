import path from 'path';
import express from 'express';
import compression from 'compression';
import proxy from 'express-http-proxy';
import Routes from './client/Routes';
import renderer from './helpers/renderer';
import createStore from './helpers/createStore';
import loadRouteData from './helpers/loadRouteData';

export function createSsrApp(options = {}) {
  const apiBaseUrl =
    options.apiBaseUrl || process.env.API_BASE_URL || 'http://localhost:5000';
  const routes = options.routes || Routes;
  const publicDir = options.publicDir || path.resolve(__dirname, '../public');

  const app = express();
  app.disable('x-powered-by');
  app.use(compression());

  app.use((req, res, next) => {
    res.set('X-Content-Type-Options', 'nosniff');
    res.set('X-Frame-Options', 'SAMEORIGIN');
    next();
  });

  app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  app.use(
    '/api',
    proxy(apiBaseUrl, {
      proxyReqOptDecorator(proxyReqOpts, srcReq) {
        proxyReqOpts.headers['x-forwarded-host'] =
          srcReq.get('host') || 'localhost:3000';
        proxyReqOpts.headers['x-forwarded-proto'] = srcReq.protocol || 'http';
        return proxyReqOpts;
      }
    })
  );

  app.use(express.static(publicDir));

  app.get('*', async (req, res, next) => {
    try {
      const store = createStore(req, {
        apiBaseUrl,
        apiClient: options.apiClient,
        timeoutMs: options.timeoutMs
      });

      await loadRouteData(store, req.path, routes);

      const context = {};
      const html = renderer(req, store, context, routes);

      if (context.url) {
        const redirectStatus = context.status === 301 ? 301 : 302;
        return res.redirect(redirectStatus, context.url);
      }

      if (context.notFound) {
        res.status(404);
      }

      return res.type('html').send(html);
    } catch (error) {
      return next(error);
    }
  });

  app.use((err, req, res, next) => {
    res.status(500).type('html').send('<!DOCTYPE html><html><body><h1>Internal Server Error</h1></body></html>');
  });

  return app;
}

export default createSsrApp;
