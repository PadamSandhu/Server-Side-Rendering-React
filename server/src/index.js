import dotenv from 'dotenv';
import { createSsrApp } from './app';

dotenv.config();

export function startSsrServer(options = {}) {
  const port = Number(options.port || process.env.PORT || 3000);
  const app = createSsrApp(options);
  const server = app.listen(port);

  const shutdown = () => {
    server.close(() => process.exit(0));
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);

  return server;
}

if (require.main === module) {
  startSsrServer();
}

export { createSsrApp };
