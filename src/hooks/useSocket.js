import { useEffect } from 'react';
import { io } from 'socket.io-client';
import { useAuthStore } from '../store/auth.store';
import { useNotificationStore } from '../store/notification.store';

let socket = null;

export function useSocket() {
  const token = useAuthStore((s) => s.accessToken);
  const addNotification = useNotificationStore((s) => s.addNotification);

  useEffect(() => {
    if (!token || socket?.connected) return;

    socket = io(import.meta.env.VITE_WS_URL || '', {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnection: true,
    });

    socket.on('notification:new', (n) => addNotification(n));
    socket.on('connect_error', (err) => console.warn('Socket error:', err.message));

    return () => {
      socket?.disconnect();
      socket = null;
    };
  }, [token]);
}

export function getSocket() {
  return socket;
}
