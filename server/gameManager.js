// FILE: /home/garuda/Documents/workspace/hallday/server/gameManager.js
import { initBombDefuse, handleBombInput, tickBomb } from './games/bombDefuse.js';
import { initOneCar, handleCarInput, tickCar } from './games/oneCarManyDrivers.js';
import { initSnake, handleSnakeInput, tickSnake } from './games/snakeGame.js';
import { initDirectionChaos, handleChaosInput, tickChaos } from './games/directionChaos.js';

const ROOM_ID = 'main';

export function createGameManager(nsp, gameType) {
  const room = {
    players: {},
    phase: 'waiting',
    gameType,
    gameState: null,
    tickInterval: null,
  };

  function getGameFns() {
    switch (gameType) {
      case 'bomb_defuse':     return { init: initBombDefuse,     input: handleBombInput,  tick: tickBomb  };
      case 'one_car':         return { init: initOneCar,         input: handleCarInput,   tick: tickCar   };
      case 'snake':           return { init: initSnake,          input: handleSnakeInput, tick: tickSnake };
      case 'direction_chaos': return { init: initDirectionChaos, input: handleChaosInput, tick: tickChaos };
      default:                return { init: initBombDefuse,     input: handleBombInput,  tick: tickBomb  };
    }
  }

  // Wrap emit so scores from game_result events are captured and game is ended
  function makeEmit(onGameResult) {
    return (event, data) => {
      nsp.to(ROOM_ID).emit(event, data);
      if (event === 'game_result' && data?.scores) {
        Object.entries(data.scores).forEach(([id, score]) => {
          if (room.players[id]) room.players[id].score = score;
        });
        if (onGameResult) onGameResult();
      }
    };
  }

  function broadcastRoomState() {
    Object.values(room.players).forEach((p) => {
      const socket = nsp.sockets.get(p.id);
      if (!socket) return;
      socket.emit('room_state', {
        players: Object.values(room.players).map(({ id, nickname, ready, score, spectating }) => ({
          id, nickname, ready, score, spectating,
        })),
        phase: room.phase,
        gameType: room.gameType,
        myId: p.id,
        spectating: p.spectating,
      });
    });
  }

  function checkAutoStart() {
    if (room.phase !== 'waiting') return;
    const activePlayers = Object.values(room.players).filter(p => !p.spectating);
    if (activePlayers.length < 1) return;
    const allReady = activePlayers.every(p => p.ready);
    if (allReady) startGame();
  }

  function startGame() {
    if (room.phase === 'playing') return;

    const players = Object.values(room.players).filter(p => !p.spectating);
    if (players.length === 0) return;

    const { init, tick } = getGameFns();
    room.phase = 'playing';

    const emit = makeEmit(() => {
      if (room.tickInterval) {
        clearInterval(room.tickInterval);
        room.tickInterval = null;
      }
      room.phase = 'result';
      broadcastRoomState();
    });

    // Pass all players (no isHost filter needed — game files do players.filter(p => !p.isHost)
    // and since isHost is undefined here, !undefined = true, so all players pass through)
    room.gameState = init(Object.values(room.players), emit);

    // Assign roles to active players
    Object.values(room.players).forEach((p) => {
      const playerState = room.gameState.players?.[p.id];
      if (playerState) {
        const s = nsp.sockets.get(p.id);
        if (s) {
          s.emit('role_assigned', {
            role: playerState.role,
            puzzle: playerState.puzzle,
          });
        }
      }
    });

    broadcastRoomState();
    nsp.to(ROOM_ID).emit('game_state_update', sanitizeGameState(room.gameState));

    const tickMs = room.gameState.tickMs || 1000;

    room.tickInterval = setInterval(() => {
      if (room.phase !== 'playing') {
        clearInterval(room.tickInterval);
        room.tickInterval = null;
        return;
      }

      const result = tick(room.gameState, emit);

      if (result?.ended) {
        clearInterval(room.tickInterval);
        room.tickInterval = null;
        room.phase = 'result';
        broadcastRoomState();
      } else {
        nsp.to(ROOM_ID).emit('game_state_update', sanitizeGameState(room.gameState));
      }
    }, tickMs);
  }

  function joinRoom(socket, nickname) {
    const isSpectating = room.phase === 'playing';

    room.players[socket.id] = {
      id: socket.id,
      nickname: nickname || `Player${Math.floor(Math.random() * 999)}`,
      ready: false,
      score: 0,
      role: null,
      spectating: isSpectating,
    };

    socket.join(ROOM_ID);
    console.log(`[join] ${nickname} (spectating=${isSpectating})`);
    broadcastRoomState();
  }

  function setReady(socket, ready) {
    if (room.phase !== 'waiting') return;
    const player = room.players[socket.id];
    if (!player || player.spectating) return;
    player.ready = ready;
    broadcastRoomState();
    checkAutoStart();
  }

  function handleInput(socket, data) {
    if (room.phase !== 'playing') return;
    const player = room.players[socket.id];
    if (!player || player.spectating) return;

    const { input } = getGameFns();
    const emit = makeEmit(() => {
      if (room.tickInterval) {
        clearInterval(room.tickInterval);
        room.tickInterval = null;
      }
      room.phase = 'result';
      broadcastRoomState();
    });

    const result = input(room.gameState, socket.id, data, emit);

    if (result?.ended) {
      if (room.tickInterval) {
        clearInterval(room.tickInterval);
        room.tickInterval = null;
      }
      room.phase = 'result';
      if (result.scores) {
        Object.entries(result.scores).forEach(([id, score]) => {
          if (room.players[id]) room.players[id].score = score;
        });
      }
      broadcastRoomState();
    }
  }

  function requestPhotoMode(socket, selectedPlayerId) {
    // Any player can request photo mode
    const player = room.players[socket.id];
    if (!player) return;
    nsp.to(ROOM_ID).emit('photo_mode_active', { photographerId: selectedPlayerId });
  }

  async function handlePhotoReady(socket, imageData) {
    try {
      const { savePhoto } = await import('./photoHandler.js');
      const photoUrl = await savePhoto(imageData);
      nsp.to(ROOM_ID).emit('photo_saved', { photoUrl });
    } catch (err) {
      console.error('photo save error', err);
    }
  }

  function playAgain(socket) {
    // Any player can trigger play again
    const player = room.players[socket.id];
    if (!player) return;

    if (room.tickInterval) {
      clearInterval(room.tickInterval);
      room.tickInterval = null;
    }

    room.phase = 'waiting';
    room.gameState = null;

    // Reset all players: clear scores, ready state, stop spectating
    Object.values(room.players).forEach(p => {
      p.score = 0;
      p.role = null;
      p.ready = false;
      p.spectating = false;
    });

    broadcastRoomState();
  }

  function removePlayer(socket) {
    delete room.players[socket.id];

    const remaining = Object.values(room.players);

    if (room.phase === 'playing' && remaining.length === 0) {
      // No players left during game — reset to waiting
      if (room.tickInterval) {
        clearInterval(room.tickInterval);
        room.tickInterval = null;
      }
      room.phase = 'waiting';
      room.gameState = null;
    }

    broadcastRoomState();

    // If we're in waiting and a player leaving means all remaining are ready, auto-start
    if (room.phase === 'waiting') {
      checkAutoStart();
    }
  }

  return { joinRoom, setReady, handleInput, requestPhotoMode, handlePhotoReady, playAgain, removePlayer };
}

function sanitizeGameState(state) {
  if (!state) return {};
  const { emit, ...safe } = state;
  return safe;
}
