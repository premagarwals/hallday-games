// FILE: /home/garuda/Documents/workspace/hallday/client/src/socket.js
import { io } from 'socket.io-client';

export function createSocket(namespace) {
  return io(namespace, {
    autoConnect: false,
  });
}
