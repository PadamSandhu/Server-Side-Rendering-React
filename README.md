# Universal React + Redux Server-Side Rendering

A single React 16, Redux 4, React Router 4 application rendered both client-side and server-side. The latter runs on port 3000 and proxies API requests to an Express and Passport application running on port 5000. Various functions can be specified to load data required to render each route. If any return 401, the user will be redirected with a 302 status. The initial Redux state is passed down to the client via a script tag, after being serialized with serialize-javascript.

## Quick Start

```bash
cp .env.example .env
npm install
npm test
npm run build
```

## Scripts

| Script | Command |
| --- | --- |
| `npm test` | `mocha --require @babel/register --exit "test/**/*.test.js"` |
| `npm run build` | `npm-run-all build:server build:client` |
| `npm run build:server` | `webpack --config server/webpack.server.js --mode production` |
| `npm run build:client` | `webpack --config server/webpack.client.js --mode production` |
| `npm run start:api` | `node api/index.js` |
| `npm run start:ssr` | `node server/build/bundle.js` |
| `npm run dev` | `npm-run-all --parallel dev:api dev:build-server dev:build-client dev:ssr` |
| `npm run dev:api` | `nodemon api/index.js` |
| `npm run dev:ssr` | `nodemon --watch server/build server/build/bundle.js` |
| `npm run dev:build-server` | `webpack --config server/webpack.server.js --mode development --watch` |
| `npm run dev:build-client` | `webpack --config server/webpack.client.js --mode development --watch` |

## Environment

```ini
NODE_ENV=development
PORT=3000
API_PORT=5000
API_BASE_URL=http://localhost:5000
API_TIMEOUT_MS=5000
CLIENT_ORIGIN=http://localhost:3000
MONGO_URI=mongodb://localhost:27017/react_ssr
COOKIE_KEY=replace-with-32-byte-session-signing-secret
GOOGLE_CLIENT_ID=replace-with-google-oauth-client-id
GOOGLE_CLIENT_SECRET=replace-with-google-oauth-client-secret
OAUTH_CALLBACK_URL=/api/auth/google/callback
```

## License

MIT
