import { Server } from 'socket.io';
import { env } from './config/env.js';

const allowedOrigins = [
  env.clientUrl,
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5174',
];

export const setupSocket = (httpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin: allowedOrigins,
      credentials: true,
    },
  });

  io.on('connection', (socket) => {
    socket.on('watch-party:join', ({ roomId, userName }) => {
      socket.join(roomId);
      socket.to(roomId).emit('watch-party:system', `${userName || 'Someone'} joined the room`);
    });

    socket.on('watch-party:sync', ({ roomId, state }) => {
      socket.to(roomId).emit('watch-party:sync', state);
    });

    socket.on('watch-party:chat', ({ roomId, message }) => {
      io.to(roomId).emit('watch-party:chat', {
        ...message,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
      });
    });
  });

  return io;
};
