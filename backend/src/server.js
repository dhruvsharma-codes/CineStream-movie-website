import http from 'http';
import app from './app.js';
import { connectDB } from './config/db.js';
import { env } from './config/env.js';
import { setupSocket } from './socket.js';

let server;

const startServer = async () => {
  await connectDB();

  server = http.createServer(app);
  setupSocket(server);

  server.listen(env.port, () => {
    console.log(`API running in ${env.nodeEnv} mode on port ${env.port}`);
  });
};

process.on('unhandledRejection', (error) => {
  console.error('Unhandled rejection:', error);
  if (server) {
    server.close(() => process.exit(1));
  } else {
    process.exit(1);
  }
});

process.on('uncaughtException', (error) => {
  console.error('Uncaught exception:', error);
  process.exit(1);
});

startServer();
