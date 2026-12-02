import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';
const isVercelServerless = SOCKET_URL.includes('.vercel.app') && import.meta.env.VITE_ENABLE_SOCKET !== 'true';

/**
 * Vercel Serverless Functions do not support persistent Socket.IO WebSockets.
 * On Vercel, we expose a safe no-op client and rely on adaptive HTTP polling.
 * On Node servers / localhost, Socket.IO connects normally.
 */
const noopSocket = {
  connected: false,
  isPollingOnly: true,
  on: () => noopSocket,
  off: () => noopSocket,
  emit: () => noopSocket,
  connect: () => noopSocket,
  disconnect: () => noopSocket
};

export const socket = isVercelServerless
  ? noopSocket
  : io(SOCKET_URL, {
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 2000
    });

export const isRealtimeSocketEnabled = !isVercelServerless;

export default socket;
