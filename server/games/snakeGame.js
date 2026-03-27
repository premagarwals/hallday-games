// FILE: /home/garuda/Documents/workspace/hallday/server/games/snakeGame.js

const GRID = 20;

const FAIL_LINES = [
  "Snake died. Even worms do better.",
  "10/10 commitment to failure.",
  "The snake has left the chat.",
];

const WIN_LINES = [
  "Runners survived. Snake couldn't catch them.",
  "Everyone escaped. The snake is embarrassed.",
  "Time's up. Runners win!",
];

const SNAKE_TAUNTS = [
  "You're a SNAKE. They're people. HOW ARE THEY FASTER??",
  "The runners have formed a support group. For laughing at you.",
  "You've been chasing them for 30 seconds. Embarrassing.",
  "They're literally lapping you at this point.",
  "Sir, the runners are waving goodbye.",
];
const RUNNER_TAUNTS = [
  "The snake is right behind you. MOVE.",
  "You're cornered. This is your fault.",
  "You had the whole map. You chose the corner.",
];

function randomFrom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomPos(occupied) {
  let attempts = 0;
  while (attempts < 500) {
    const x = Math.floor(Math.random() * GRID);
    const y = Math.floor(Math.random() * GRID);
    if (!occupied.has(`${x},${y}`)) return { x, y };
    attempts++;
  }
  return { x: 0, y: 0 };
}

export function initSnake(players, emit) {
  const nonHosts = players.filter(p => !p.isHost);
  const playerMap = {};

  nonHosts.forEach((p, i) => {
    playerMap[p.id] = {
      id: p.id,
      nickname: p.nickname,
      role: i === 0 ? 'Snake' : 'Runner',
      puzzle: null,
    };
  });

  const snakeBody = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
  const snakeOcc = new Set(snakeBody.map(b => `${b.x},${b.y}`));

  // Spawn runners far from snake center
  const runners = {};
  nonHosts.filter((_, i) => i > 0).forEach((p) => {
    let pos;
    let attempts = 0;
    do {
      pos = {
        x: Math.floor(Math.random() * GRID),
        y: Math.floor(Math.random() * GRID),
      };
      attempts++;
    } while (
      (snakeOcc.has(`${pos.x},${pos.y}`) || (Math.abs(pos.x - 10) + Math.abs(pos.y - 10)) < 6)
      && attempts < 200
    );
    runners[p.id] = { x: pos.x, y: pos.y, alive: true, lastMove: 0 };
  });

  return {
    tickMs: 250,           // snake moves 4x/sec — faster than runners
    gridSize: GRID,
    snake: {
      body: snakeBody,
      direction: 'right',
      nextDirection: 'right',
    },
    score: 0,
    tickCount: 0,
    totalTime: 20,
    timeLeft: 20,
    alive: true,
    runners,
    players: playerMap,
    emit,
  };
}

const OPPOSITES = { up: 'down', down: 'up', left: 'right', right: 'left' };
const DIR_DELTA = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };

export function tickSnake(state, emit) {
  if (!state.alive) return { ended: true };

  state.tickCount++;
  const elapsed = state.tickCount * state.tickMs;
  state.timeLeft = Math.max(0, state.totalTime - Math.floor(elapsed / 1000));

  // Taunt snake player if no kills at halfway
  if (state.timeLeft === 10 && state.score === 0) {
    emit('taunt', { message: randomFrom(SNAKE_TAUNTS) });
  }
  if (state.timeLeft === 5 && state.score === 0) {
    emit('taunt', { message: "5 seconds left, zero kills. The runners are literally laughing." });
  }

  // Apply direction
  if (state.snake.nextDirection && state.snake.nextDirection !== OPPOSITES[state.snake.direction]) {
    state.snake.direction = state.snake.nextDirection;
  }

  const delta = DIR_DELTA[state.snake.direction];
  const head = state.snake.body[0];
  const newHead = { x: head.x + delta.x, y: head.y + delta.y };

  // Wall collision
  if (newHead.x < 0 || newHead.x >= GRID || newHead.y < 0 || newHead.y >= GRID) {
    state.alive = false;
    emit('sound_trigger', 'explosion');
    emit('game_result', {
      won: false,
      message: 'Snake hit the wall! Runners win!',
      sarcasticLine: randomFrom(FAIL_LINES),
      scores: buildScores(state, 'runners'),
    });
    return { ended: true };
  }

  // Self collision
  if (state.snake.body.slice(1).some(s => s.x === newHead.x && s.y === newHead.y)) {
    state.alive = false;
    emit('sound_trigger', 'explosion');
    emit('game_result', {
      won: false,
      message: 'Snake ate itself! Runners win!',
      sarcasticLine: 'Impressive. It ate itself.',
      scores: buildScores(state, 'runners'),
    });
    return { ended: true };
  }

  // Move snake (no food — just advance, no tail removal yet)
  state.snake.body.unshift(newHead);

  // Check if snake head ate a runner
  let ateRunner = false;
  const aliveRunnerIds = Object.keys(state.runners).filter(id => state.runners[id].alive);
  for (const id of aliveRunnerIds) {
    const r = state.runners[id];
    if (r.x === newHead.x && r.y === newHead.y) {
      r.alive = false;
      ateRunner = true;
      state.score++;
      emit('sound_trigger', 'defuse');
    }
  }

  if (ateRunner) {
    // Grow snake by 3 extra cells (keep 3 extra at tail)
    const tail = state.snake.body[state.snake.body.length - 1];
    for (let i = 0; i < 3; i++) state.snake.body.push({ ...tail });
  } else {
    // Normal move: remove tail
    state.snake.body.pop();
  }

  // Check win: all runners eaten
  const totalRunners = Object.keys(state.runners).length;
  const aliveCount = Object.values(state.runners).filter(r => r.alive).length;
  if (totalRunners > 0 && aliveCount === 0) {
    state.alive = false;
    emit('sound_trigger', 'win');
    emit('game_result', {
      won: true,
      message: `Snake ate everyone! Length: ${state.snake.body.length}`,
      sarcasticLine: 'The snake wins. Nobody escaped.',
      scores: buildScores(state, 'snake'),
    });
    return { ended: true };
  }

  // Panic at 5s
  if (state.timeLeft === 5) emit('sound_trigger', 'panic');

  // Time up — runners win
  if (state.timeLeft <= 0) {
    state.alive = false;
    emit('sound_trigger', 'win');
    emit('game_result', {
      won: true,
      message: `Runners survived! ${aliveCount} runner(s) escaped the snake!`,
      sarcasticLine: randomFrom(WIN_LINES),
      scores: buildScores(state, 'runners'),
    });
    return { ended: true };
  }

  return null;
}

export function handleSnakeInput(state, playerId, { type, data }, emit) {
  const player = state.players[playerId];
  if (!player) return null;

  if (player.role === 'Snake' && type === 'direction') {
    if (data && data !== OPPOSITES[state.snake.direction]) {
      state.snake.nextDirection = data;
    }
  }

  if (player.role === 'Runner' && type === 'move') {
    const runner = state.runners[playerId];
    if (!runner || !runner.alive) return null;

    const now = Date.now();
    if (now - runner.lastMove < 450) return null; // runners slower than snake

    const d = DIR_DELTA[data];
    if (!d) return null;

    const nx = runner.x + d.x;
    const ny = runner.y + d.y;

    if (nx < 0 || nx >= GRID || ny < 0 || ny >= GRID) return null;

    // Can't walk into snake body
    if (state.snake.body.some(s => s.x === nx && s.y === ny)) {
      emit('sound_trigger', 'wrong');
      return null;
    }

    runner.x = nx;
    runner.y = ny;
    runner.lastMove = now;

    // Walked into snake head
    const snakeHead = state.snake.body[0];
    if (nx === snakeHead.x && ny === snakeHead.y) {
      runner.alive = false;
      emit('sound_trigger', 'explosion');
    }
  }

  return null;
}

function buildScores(state, winner) {
  const scores = {};
  Object.values(state.players).forEach(p => {
    if (p.role === 'Snake') {
      scores[p.id] = winner === 'snake'
        ? state.score * 200 + 500
        : state.score * 30;
    } else {
      const runner = state.runners[p.id];
      if (winner === 'runners') {
        scores[p.id] = runner?.alive ? 300 + state.timeLeft * 5 : 50;
      } else {
        scores[p.id] = runner?.alive ? 100 : 0;
      }
    }
  });
  return scores;
}
