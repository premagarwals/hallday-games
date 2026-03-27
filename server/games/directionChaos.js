// FILE: /home/garuda/Documents/workspace/hallday/server/games/directionChaos.js

const ROLES = ['Navigator', 'Map Reader', 'Scrambler', 'Timer Watcher'];
const SCRAMBLER_COOLDOWN = 12;

const WIN_LINES = [
  "Found the exit. Only took forever.",
  "Escaped. GPS not required apparently.",
  "Lucky. The maze felt bad for you.",
];

const FAIL_LINES = [
  "Still lost. The maze wins.",
  "You had a map. Still failed.",
  "The exit was right there. Kind of.",
  "Incredible. Impressively lost.",
];

const CHAOS_TAUNTS = [
  "You've been on this cell for 15 seconds. The exit is JUDGING you.",
  "Left means RIGHT. RIGHT means LEFT. This is not hard.",
  "The maze is embarrassed for you.",
  "You're going IN CIRCLES. Literally.",
  "A blindfolded person with no arms is doing better.",
];

function randomFrom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateMaze() {
  const ROWS = 10, COLS = 10;
  // Start with all walls
  const maze = Array.from({ length: ROWS }, () => Array(COLS).fill(1));

  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function carve(x, y) {
    maze[y][x] = 0;
    const dirs = shuffle([
      { dx: 0, dy: -2 },
      { dx: 0, dy: 2 },
      { dx: -2, dy: 0 },
      { dx: 2, dy: 0 },
    ]);
    for (const { dx, dy } of dirs) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx > 0 && nx < COLS - 1 && ny > 0 && ny < ROWS - 1 && maze[ny][nx] === 1) {
        // Carve wall between
        maze[y + dy / 2][x + dx / 2] = 0;
        carve(nx, ny);
      }
    }
  }

  carve(1, 1);

  // Ensure start and end are open
  maze[1][1] = 0;
  maze[7][7] = 0;

  return maze;
}

function generateScramble() {
  const dirs = ['up', 'down', 'left', 'right'];

  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  let shuffled;
  let isIdentity = true;
  while (isIdentity) {
    shuffled = shuffle(dirs);
    // Check at least 2 positions differ from identity
    let diffs = 0;
    dirs.forEach((d, i) => { if (d !== shuffled[i]) diffs++; });
    isIdentity = diffs < 2;
  }

  const map = {};
  dirs.forEach((d, i) => { map[d] = shuffled[i]; });
  return map;
}

export function initDirectionChaos(players, emit) {
  const nonHosts = players.filter(p => !p.isHost);
  const playerMap = {};

  nonHosts.forEach((p, i) => {
    playerMap[p.id] = {
      id: p.id,
      nickname: p.nickname,
      role: ROLES[i % ROLES.length],
      puzzle: null,
    };
  });

  return {
    tickMs: 1000,
    maze: generateMaze(),
    playerPos: { x: 1, y: 1 },
    exitPos: { x: 7, y: 7 },
    directionMap: generateScramble(),
    totalTime: 20,
    timeLeft: 20,
    scramblerCooldown: 0,
    SCRAMBLER_COOLDOWN,
    reached: false,
    moves: 0,
    wrongMoves: 0,
    players: playerMap,
    emit,
  };
}

export function tickChaos(state, emit) {
  state.timeLeft--;

  if (state.scramblerCooldown > 0) {
    state.scramblerCooldown--;
  }

  if (state.timeLeft === 5) {
    emit('sound_trigger', 'panic');
  }

  if (state.timeLeft === 10 && state.wrongMoves < 3) {
    emit('taunt', { message: "10 seconds left and you haven't even hit a wall yet? At least TRY." });
  }
  if (state.timeLeft === 7) {
    emit('taunt', { message: randomFrom(CHAOS_TAUNTS) });
  }

  if (state.timeLeft <= 0) {
    emit('sound_trigger', 'explosion');
    emit('game_result', {
      won: false,
      message: randomFrom(FAIL_LINES),
      scores: buildScores(state, false),
    });
    return { ended: true };
  }

  return null;
}

export function handleChaosInput(state, playerId, { type, data }, emit) {
  const player = state.players[playerId];
  if (!player) return null;

  const role = player.role;

  if (role === 'Navigator' && type === 'move') {
    const actualDir = state.directionMap[data];
    if (!actualDir) return null;

    const deltas = {
      up: { x: 0, y: -1 },
      down: { x: 0, y: 1 },
      left: { x: -1, y: 0 },
      right: { x: 1, y: 0 },
    };

    const d = deltas[actualDir];
    if (!d) return null;

    const newPos = { x: state.playerPos.x + d.x, y: state.playerPos.y + d.y };

    // Bounds check
    if (newPos.x < 0 || newPos.x >= 10 || newPos.y < 0 || newPos.y >= 10) {
      state.wrongMoves++;
      emit('sound_trigger', 'wrong');
      if (state.wrongMoves > 3) {
        emit('sound_trigger', 'explosion');
        emit('game_result', { won: false, message: "Too many wall crashes. The maze is embarrassed.", scores: buildScores(state, false) });
        return { ended: true };
      }
      return null;
    }

    // Wall check
    if (state.maze[newPos.y][newPos.x] !== 0) {
      state.wrongMoves++;
      emit('sound_trigger', 'wrong');
      if (state.wrongMoves > 3) {
        emit('sound_trigger', 'explosion');
        emit('game_result', { won: false, message: "Too many wall crashes. The maze is embarrassed.", scores: buildScores(state, false) });
        return { ended: true };
      }
      return null;
    }

    state.playerPos = newPos;
    state.moves++;

    // Check exit
    if (newPos.x === state.exitPos.x && newPos.y === state.exitPos.y) {
      state.reached = true;
      emit('sound_trigger', 'win');
      emit('game_result', {
        won: true,
        message: `Escaped in ${state.moves} moves! ${randomFrom(WIN_LINES)}`,
        scores: buildScores(state, true),
      });
      return { ended: true };
    }
  }

  if (role === 'Scrambler' && type === 'scramble' && state.scramblerCooldown === 0) {
    const { a, b } = data || {};
    if (!a || !b || !state.directionMap[a] || !state.directionMap[b]) return null;

    // Swap what a maps to with what b maps to
    const tmp = state.directionMap[a];
    state.directionMap[a] = state.directionMap[b];
    state.directionMap[b] = tmp;

    state.scramblerCooldown = SCRAMBLER_COOLDOWN;
    emit('game_state_update', sanitize(state));
  }

  // Map Reader: hint is a no-op
  if (role === 'Map Reader' && type === 'hint') {
    // no-op
  }

  return null;
}

function sanitize(state) {
  const { emit, ...safe } = state;
  return safe;
}

function buildScores(state, won) {
  const scores = {};
  Object.values(state.players).forEach(p => {
    if (won) {
      if (p.role === 'Navigator') {
        scores[p.id] = 200 + state.timeLeft * 3;
      } else {
        scores[p.id] = 50 + state.timeLeft;
      }
    } else {
      scores[p.id] = 0;
    }
  });
  return scores;
}
