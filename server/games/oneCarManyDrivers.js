// FILE: /home/garuda/Documents/workspace/hallday/server/games/oneCarManyDrivers.js

const GRID_W = 7;
const GRID_H = 14;
const CAR_MOVE_THROTTLE = 150;  // ms between car moves
const OBS_MOVE_THROTTLE = 200;  // ms between obstacle moves
const OBS_DRIFT_TICKS = 5;      // auto-drift obstacle down every N ticks

const CRASH_LINES = [
  "Bro just TURN. It was RIGHT THERE.",
  "Literally a 50/50. And you failed.",
  "The obstacle player is crying laughing rn.",
  "Did you see it coming? Yes. Did you dodge? No.",
  "PHYSICS. WINS. AGAIN.",
  "You absolute legend. Zero survival instincts.",
];

const WIN_LINES = [
  "Somehow alive. Remarkable.",
  "Survived on pure spite.",
  "The obstacles were also confused tbh.",
];

const RAGEBAIT_CAR = [
  "IT'S RIGHT THERE. MOVE YOUR CAR!!",
  "Left. Right. Pick one. ANY ONE.",
  "The obstacle player is a god. You are not.",
  "Three lanes and you still picked the wrong one.",
  "I've seen parked cars dodge better.",
];

function randomFrom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function rand(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function initOneCar(players, emit) {
  const nonHosts = players.filter(p => !p.isHost);
  const playerMap = {};
  const obstacles = [];

  // Role assignment (asymmetric split)
  // 2 players: Driver (all 4 dirs) + Obstacle
  // 3+ players: UpRight + DownLeft + Obstacle(s)
  //   UpRight  = controls UP and RIGHT only
  //   DownLeft = controls DOWN and LEFT only
  nonHosts.forEach((p, i) => {
    let role;
    if (nonHosts.length <= 2) {
      role = i === 0 ? 'Driver' : 'Obstacle';
    } else {
      if (i === 0) role = 'UpRight';
      else if (i === 1) role = 'DownLeft';
      else role = 'Obstacle';
    }
    playerMap[p.id] = { id: p.id, nickname: p.nickname, role, puzzle: null };
  });

  // Create one obstacle per Obstacle player (max 2)
  let obsCount = 0;
  Object.values(playerMap).forEach(p => {
    if (p.role === 'Obstacle' && obsCount < 2) {
      obstacles.push({
        id: obsCount,
        col: rand(0, GRID_W - 1),
        row: obsCount === 0 ? 0 : -7, // stagger starts
        ownerId: p.id,
        driftTick: 0,
        lastMove: 0,
      });
      obsCount++;
    }
  });

  return {
    tickMs: 150,
    gridW: GRID_W,
    gridH: GRID_H,
    car: { col: 3, row: 11, lastMove: 0 },
    obstacles,
    players: playerMap,
    score: 0,
    tickCount: 0,
    totalTime: 60,
    timeLeft: 60,
    crashed: false,
    tauntTick: 0,
    emit,
  };
}

export function tickCar(state, emit) {
  if (state.crashed) return { ended: true };

  state.tickCount++;
  const elapsed = state.tickCount * state.tickMs;
  state.timeLeft = Math.max(0, state.totalTime - Math.floor(elapsed / 1000));

  // Auto-drift obstacles down every OBS_DRIFT_TICKS ticks
  if (state.tickCount % OBS_DRIFT_TICKS === 0) {
    state.obstacles.forEach(obs => {
      obs.row += 1;
      if (obs.row >= state.gridH) {
        // Respawn at top
        obs.row = 0;
        obs.col = rand(0, state.gridW - 1);
      }
    });
  }

  // Collision detection
  const car = state.car;
  const hit = state.obstacles.some(obs => obs.row >= 0 && obs.col === car.col && obs.row === car.row);
  if (hit) {
    state.crashed = true;
    emit('sound_trigger', 'explosion');
    emit('taunt', { message: randomFrom(CRASH_LINES) });
    emit('game_result', {
      won: false,
      message: randomFrom(CRASH_LINES),
      sarcasticLine: randomFrom(CRASH_LINES),
      scores: buildScores(state, false),
    });
    return { ended: true };
  }

  // Ragebait: taunt when obstacle is 2 rows away from car
  const dangerous = state.obstacles.some(obs =>
    obs.row >= 0 && obs.col === car.col && Math.abs(obs.row - car.row) <= 2
  );
  if (dangerous && state.tickCount - state.tauntTick > 20) {
    state.tauntTick = state.tickCount;
    emit('taunt', { message: randomFrom(RAGEBAIT_CAR) });
  }

  state.score++;

  if (state.timeLeft <= 0) {
    emit('sound_trigger', 'win');
    emit('game_result', {
      won: true,
      message: randomFrom(WIN_LINES),
      sarcasticLine: randomFrom(WIN_LINES),
      scores: buildScores(state, true),
    });
    return { ended: true };
  }

  return null;
}

export function handleCarInput(state, playerId, { type, data }, emit) {
  if (state.crashed) return null;
  const player = state.players[playerId];
  if (!player) return null;

  const now = Date.now();
  const role = player.role;
  const car = state.car;

  const CAR_ROLES = ['Driver', 'UpRight', 'DownLeft'];
  const ALLOWED_DIRS = {
    Driver:   ['up', 'down', 'left', 'right'],
    UpRight:  ['up', 'right'],
    DownLeft: ['down', 'left'],
  };

  if (CAR_ROLES.includes(role) && type === 'move') {
    if (now - car.lastMove < CAR_MOVE_THROTTLE) return null;
    if (!ALLOWED_DIRS[role]?.includes(data)) return null;
    if (data === 'left'  && car.col > 0)               { car.col--; car.lastMove = now; }
    if (data === 'right' && car.col < state.gridW - 1) { car.col++; car.lastMove = now; }
    if (data === 'up'    && car.row > 0)               { car.row--; car.lastMove = now; }
    if (data === 'down'  && car.row < state.gridH - 1) { car.row++; car.lastMove = now; }
  }

  if (role === 'Obstacle' && type === 'obs_move') {
    const obs = state.obstacles.find(o => o.ownerId === playerId);
    if (!obs) return null;
    if (now - obs.lastMove < OBS_MOVE_THROTTLE) return null;
    if (data === 'left' && obs.col > 0) { obs.col--; obs.lastMove = now; }
    if (data === 'right' && obs.col < state.gridW - 1) { obs.col++; obs.lastMove = now; }
    if (data === 'down') {
      obs.row += 1;
      if (obs.row >= state.gridH) {
        obs.row = 0;
        obs.col = rand(0, state.gridW - 1);
      }
      obs.lastMove = now;
    }
    // no 'up' — obstacle cannot go back
  }

  return null;
}

function buildScores(state, won) {
  const scores = {};
  Object.values(state.players).forEach(p => {
    if (p.role === 'Obstacle') {
      scores[p.id] = won ? 0 : state.score * 5 + 200; // obstacle wins when car crashes
    } else {
      scores[p.id] = won ? state.score * 10 + 300 : 0;
    }
  });
  return scores;
}
