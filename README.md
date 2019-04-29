# Universal React + Redux Server-Side Rendering

![React 16 SSR](https://img.shields.io/badge/React-16%20SSR-0891B2?style=flat) ![Redux 4](https://img.shields.io/badge/Redux-4-4F46E5?style=flat)

React 16, Redux 4 and React Router 4. Isomorphic, with an SSR renderer listening on port 3000 and an Express/Passport (Google OAuth) API on port 5000. Cookies from the browser are sent with requests to `/api/*`. The renderer finds all matching routes for the requested URL, calls `loadData(store)` on each, and waits for the resulting promises to complete.

![Universal React SSR data loading, XSS-safe serialization, and hydration pipeline](docs/architecture.svg)

## Auth redirects, XSS escaping & dev watchers

A 401 response from any of these requests will cause a 302 to be returned, so no unauthenticated 'shell' is ever sent to the client. The initial Redux state is set on `window.INITIAL_STATE`, via `serialize-javascript`, to prevent `</script>` in user input escaping the `<script>` tag.

Copy `.env.example` to `.env` (`MONGO_URI`, `COOKIE_KEY`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`) and run the tests, or `npm run dev` to start the 4 Webpack and nodemon processes:

```bash
cp .env.example .env
npm install
npm test
npm run dev
```

Production bundles compile via `npm run build` (`npm run start:api` and `npm run start:ssr`).
