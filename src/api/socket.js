import { io } from 'socket.io-client';

/**
 * Resolves the Socket.IO URL safely, avoiding the Vite dev server port (5173).
 */
const resolveSocketUrl = () => {
  let url = import.meta.env.VITE_SOCKET_URL;

  if (!url || url.includes('localhost:5173') || url.includes('127.0.0.1:5173')) {
    return 'http://localhost:5000';
  }

  return url.trim().replace(/\/+$/, '');
};

const SOCKET_URL = resolveSocketUrl();

/**
 * Singleton Socket.IO Client for real-time synchronization
 */
export const socket = io(SOCKET_URL, {
  autoConnect: true,
  reconnection: true,
  reconnectionAttempts: 10,
  reconnectionDelay: 1000
});

export default socket;
