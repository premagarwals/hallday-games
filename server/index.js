// FILE: /home/garuda/Documents/workspace/hallday/server/index.js
import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import QRCode from 'qrcode';
import { createGameManager } from './gameManager.js';
import { setupPhotoHandler } from './photoHandler.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = parseInt(process.env.PORT || '3000');

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, { cors: { origin: '*' } });

app.use(cors({ origin: '*' }));
app.use(express.json({ limit: '10mb' }));

const clientDist = path.join(__dirname, '../client/dist');
app.use(express.static(clientDist));

function getLanIp() {
  const ifaces = os.networkInterfaces();
  for (const iface of Object.values(ifaces)) {
    for (const alias of iface) {
      if (alias.family === 'IPv4' && !alias.internal) return alias.address;
    }
  }
  return '127.0.0.1';
}

app.get('/api/qr', async (req, res) => {
  try {
    const ip = getLanIp();
    const url = `http://${ip}:${PORT}`;
    const qr = await QRCode.toDataURL(url + '/invite', { width: 300, margin: 2 });
    res.json({ qr, url, ip, port: PORT });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

setupPhotoHandler(app, __dirname);

app.get('*', (req, res) => {
  const indexPath = path.join(clientDist, 'index.html');
  res.sendFile(indexPath, (err) => {
    if (err) res.status(404).send('Run: cd client && npm run build');
  });
});

const GAMES = [
  { namespace: '/bomb-defuse',     gameType: 'bomb_defuse' },
  { namespace: '/one-car',         gameType: 'one_car' },
  { namespace: '/snake',           gameType: 'snake' },
  { namespace: '/direction-chaos', gameType: 'direction_chaos' },
];

GAMES.forEach(({ namespace, gameType }) => {
  const nsp = io.of(namespace);
  const manager = createGameManager(nsp, gameType);

  nsp.on('connection', (socket) => {
    console.log(`[${gameType}] +${socket.id.slice(0, 6)}`);

    socket.on('join_room',          ({ nickname }) =>            manager.joinRoom(socket, nickname));
    socket.on('set_ready',          ({ ready }) =>               manager.setReady(socket, ready));
    socket.on('input_event',        (data) =>                    manager.handleInput(socket, data));
    socket.on('request_photo_mode', ({ selectedPlayerId }) =>    manager.requestPhotoMode(socket, selectedPlayerId));
    socket.on('photo_ready',        ({ imageData }) =>           manager.handlePhotoReady(socket, imageData));
    socket.on('play_again',         () =>                        manager.playAgain(socket));
    socket.on('disconnect',         () => {
      manager.removePlayer(socket);
      console.log(`[${gameType}] -${socket.id.slice(0, 6)}`);
    });
  });
});

httpServer.listen(PORT, '0.0.0.0', () => {
  const ip = getLanIp();
  console.log(`\n  Hallday running on ${ip}:${PORT}`);
  console.log(`  Invite:          http://${ip}:${PORT}/invite`);
  console.log(`  Bomb Defuse:     http://${ip}:${PORT}/bomb-defuse`);
  console.log(`  One Car:         http://${ip}:${PORT}/one-car`);
  console.log(`  Snake:           http://${ip}:${PORT}/snake`);
  console.log(`  Direction Chaos: http://${ip}:${PORT}/direction-chaos\n`);
});
