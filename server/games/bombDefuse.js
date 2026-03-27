// FILE: /home/garuda/Documents/workspace/hallday/server/games/bombDefuse.js

function rand(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomFrom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

const COLORS = ['red', 'blue', 'green', 'yellow'];
const TOTAL_STAGES = 5;
const STAGE_TIME = 15;

// difficulty: 1 (easy) to 5 (hard)
function generatePuzzle(difficulty) {
  // Each difficulty unlocks more types and harder values
  const types = difficulty <= 1
    ? ['math', 'color']
    : difficulty <= 2
    ? ['math', 'color', 'pattern']
    : difficulty <= 3
    ? ['math', 'pattern', 'memory']
    : ['math', 'pattern', 'memory', 'equation'];

  const type = randomFrom(types);

  if (type === 'math') {
    if (difficulty <= 1) {
      const a = rand(1, 9), b = rand(1, 9);
      return { type, question: `${a} + ${b} = ?`, answer: String(a + b), timeLimit: STAGE_TIME };
    }
    if (difficulty === 2) {
      const a = rand(10, 50), b = rand(10, 50);
      const op = randomFrom(['+', '-']);
      const answer = op === '+' ? a + b : a - b;
      return { type, question: `${a} ${op} ${b} = ?`, answer: String(answer), timeLimit: STAGE_TIME };
    }
    if (difficulty === 3) {
      const a = rand(3, 12), b = rand(3, 12);
      return { type, question: `${a} × ${b} = ?`, answer: String(a * b), timeLimit: STAGE_TIME };
    }
    if (difficulty === 4) {
      const a = rand(5, 20), b = rand(2, 10), c = rand(1, 5);
      return { type, question: `${a} × ${b} - ${c} = ?`, answer: String(a * b - c), timeLimit: STAGE_TIME };
    }
    // difficulty 5
    const a = rand(10, 30), b = rand(2, 9), c = rand(10, 50);
    return { type, question: `(${a} + ${b}) × ${b} - ${c} = ?`, answer: String((a + b) * b - c), timeLimit: STAGE_TIME };
  }

  if (type === 'equation') {
    // Solve for X: X + b = c  or  X * b = c
    const b = rand(2, 9);
    const x = rand(2, 20);
    const op = randomFrom(['+', '×']);
    const c = op === '+' ? x + b : x * b;
    return { type: 'math', question: `X ${op} ${b} = ${c}, X = ?`, answer: String(x), timeLimit: STAGE_TIME };
  }

  if (type === 'color') {
    // Harder at higher difficulty: color names are shown in WRONG color
    const target = randomFrom(COLORS);
    const displayColor = difficulty >= 3 ? randomFrom(COLORS.filter(c => c !== target)) : target;
    return { type: 'color', target, displayColor, answer: target, timeLimit: STAGE_TIME };
  }

  if (type === 'pattern') {
    const length = 3 + difficulty; // 4 at diff 2, 7 at diff 5
    const sequence = Array.from({ length }, () => randomFrom(COLORS));
    return { type: 'pattern', sequence, answer: sequence.join(','), timeLimit: STAGE_TIME };
  }

  if (type === 'memory') {
    const length = 2 + difficulty; // 3 at diff 1 but this type starts at diff 3 so min 5
    const items = Array.from({ length }, () => randomFrom(COLORS));
    return { type: 'memory', items, answer: items.join(','), timeLimit: STAGE_TIME };
  }
}

const RAGEBAIT_STAGE = [
  "This is embarrassing. Really.",
  "A toddler solved this faster.",
  "The bomb is literally begging you to fail.",
  "FOUR seconds left and you're still thinking??",
  "Do you need a calculator? A mirror? Both?",
  "Your ancestors are watching. Disappointed.",
  "This was supposed to be the EASY stage.",
];

const RAGEBAIT_FAIL = [
  "Boom. You had ONE job.",
  "Physics: 1. You: 0.",
  "Incredible. Monumentally stupid.",
  "The bomb enjoyed that. You didn't.",
  "Next time try reading the puzzle.",
  "Bold strategy. Zero results.",
  "I've seen rocks solve this faster.",
];

const SARCASTIC_WIN = [
  "Lucky. Try not to brag.",
  "Barely scraped it. Congrats I guess.",
  "Somehow you survived. Incredible.",
  "5 stages. You almost failed all of them.",
];

export function initBombDefuse(players, emit) {
  const nonHosts = players.filter(p => !p.isHost);
  const playerStates = {};

  nonHosts.forEach((p) => {
    const puzzle = generatePuzzle(1); // stage 1 = difficulty 1
    playerStates[p.id] = {
      id: p.id,
      nickname: p.nickname,
      role: 'Wire',
      puzzle,
      solved: false,
      failed: false,
    };
  });

  return {
    players: playerStates,
    tickMs: 1000,
    stage: 1,
    totalStages: TOTAL_STAGES,
    stageTimeLeft: STAGE_TIME,
    tauntSent: false,
    emit,
  };
}

function advanceStage(state, emit) {
  if (state.stage >= state.totalStages) {
    // Won!
    emit('sound_trigger', 'win');
    emit('game_result', {
      won: true,
      message: `All ${state.totalStages} stages defused!`,
      sarcasticLine: randomFrom(SARCASTIC_WIN),
      scores: buildScores(state, true),
    });
    return { ended: true };
  }

  state.stage += 1;
  state.stageTimeLeft = STAGE_TIME;
  state.tauntSent = false;

  // Generate new harder puzzle for each player
  Object.values(state.players).forEach(p => {
    p.puzzle = generatePuzzle(state.stage);
    p.solved = false;
    p.failed = false;
  });

  const puzzleMap = {};
  Object.values(state.players).forEach(p => { puzzleMap[p.id] = p.puzzle; });

  emit('sound_trigger', 'defuse');
  emit('stage_clear', {
    completedStage: state.stage - 1,
    newStage: state.stage,
    totalStages: state.totalStages,
    puzzles: puzzleMap,
  });

  return null;
}

export function tickBomb(state, emit) {
  state.stageTimeLeft -= 1;

  // Ragebait at 7s left
  if (state.stageTimeLeft === 7 && !state.tauntSent) {
    state.tauntSent = true;
    emit('taunt', { message: randomFrom(RAGEBAIT_STAGE) });
  }

  if (state.stageTimeLeft === 3) {
    emit('sound_trigger', 'panic');
  }

  if (state.stageTimeLeft <= 0) {
    emit('sound_trigger', 'explosion');
    emit('game_result', {
      won: false,
      message: `Stage ${state.stage} failed! Time ran out.`,
      sarcasticLine: randomFrom(RAGEBAIT_FAIL),
      scores: buildScores(state, false),
    });
    return { ended: true };
  }

  return null;
}

export function handleBombInput(state, playerId, { answer }, emit) {
  const player = state.players[playerId];
  if (!player || player.solved || player.failed) return null;

  const correct = String(answer).trim().toLowerCase() === String(player.puzzle.answer).trim().toLowerCase();

  if (!correct) {
    player.failed = true;
    emit('sound_trigger', 'explosion');
    emit('taunt', { message: randomFrom(RAGEBAIT_FAIL) });
    emit('game_result', {
      won: false,
      message: `${player.nickname} cut the wrong wire!`,
      sarcasticLine: randomFrom(RAGEBAIT_FAIL),
      scores: buildScores(state, false),
    });
    return { ended: true };
  }

  player.solved = true;
  emit('sound_trigger', 'defuse');

  const allSolved = Object.values(state.players).every(p => p.solved);
  if (allSolved) {
    return advanceStage(state, emit);
  }

  return null;
}

function buildScores(state, won) {
  const scores = {};
  Object.values(state.players).forEach(p => {
    scores[p.id] = p.solved
      ? (won ? state.stage * 200 + state.stageTimeLeft * 50 : 50)
      : 0;
  });
  return scores;
}
