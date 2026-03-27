// FILE: /home/garuda/Documents/workspace/hallday/client/src/games/DirectionChaos/PlayerView.jsx
import React, { useCallback } from 'react';
import { useGame } from '../../App.jsx';

const DIR_ARROWS = { up: '▲', down: '▼', left: '◀', right: '▶' };
const DIR_LABEL = { up: 'UP', down: 'DOWN', left: 'LEFT', right: 'RIGHT' };

function TimerHeader({ gameState }) {
  const timeLeft = gameState?.timeLeft ?? 20;
  const wrongMoves = gameState?.wrongMoves ?? 0;
  const livesLeft = Math.max(0, 3 - wrongMoves);
  const timerColor = timeLeft <= 5 ? 'var(--neon-pink)' : timeLeft <= 10 ? 'var(--neon-pink)' : timeLeft <= 20 ? 'var(--neon-yellow)' : 'var(--neon-cyan)';
  const livesColor = livesLeft === 0 ? 'var(--neon-pink)' : livesLeft === 1 ? 'var(--neon-yellow)' : 'var(--neon-green)';
  return (
    <div style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '0.75rem 1rem',
      background: 'var(--surface)',
      borderBottom: '1px solid rgba(255,255,255,0.08)',
    }}>
      <div style={{ fontFamily: 'var(--font-heading)', fontSize: '1.4rem', color: timerColor }}>
        {timeLeft}s
      </div>
      <div style={{ fontFamily: 'var(--font-heading)', fontSize: '1rem', color: livesColor }}>
        {'■'.repeat(livesLeft)}{'□'.repeat(3 - livesLeft)} LIVES
      </div>
      <div style={{ color: 'var(--text-dim)', fontSize: '0.85rem' }}>
        {gameState?.moves ?? 0} moves
      </div>
    </div>
  );
}

function MazeGrid({ maze, playerPos, exitPos, small = false }) {
  const CELL = small ? 20 : 28;
  const GRID = 10;
  if (!maze || maze.length === 0) return null;
  return (
    <div style={{ display: 'inline-block', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 4 }}>
      {maze.map((row, r) => (
        <div key={r} style={{ display: 'flex' }}>
          {row.map((cell, c) => {
            const isWall = cell === 1;
            const isPlayer = playerPos && playerPos.x === c && playerPos.y === r;
            const isExit = exitPos && exitPos.x === c && exitPos.y === r;
            return (
              <div key={c} style={{
                width: CELL,
                height: CELL,
                background: isWall ? '#1a1a2e' : isExit ? 'rgba(6,214,160,0.3)' : '#12121a',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: CELL * 0.55,
                lineHeight: 1,
              }}>
                {isPlayer ? '🚶' : isExit ? '🚪' : ''}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

function NavigatorView({ gameState, socket }) {
  const scramble = gameState?.directionMap || {};
  const playerPos = gameState?.playerPos || { x: 1, y: 1 };
  const exitPos = gameState?.exitPos || { x: 7, y: 7 };
  const dx = Math.abs(playerPos.x - exitPos.x);
  const dy = Math.abs(playerPos.y - exitPos.y);
  const dist = dx + dy;

  const send = useCallback((dir) => {
    socket.emit('input_event', { type: 'move', data: dir });
  }, [socket]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, padding: '1rem', alignItems: 'center' }}>
      <div style={{ fontFamily: 'var(--font-heading)', fontSize: '1.4rem', color: 'var(--neon-purple)', marginBottom: '0.5rem' }}>
        🧭 NAVIGATOR
      </div>

      <div style={{ color: 'var(--text-dim)', fontSize: '0.8rem', marginBottom: '0.75rem' }}>
        Distance to exit: <strong style={{ color: 'var(--neon-cyan)' }}>{dist} steps</strong>
      </div>

      {/* Scramble info - shows button label vs actual result */}
      {Object.keys(scramble).length > 0 && (
        <div className="card" style={{ width: '100%', marginBottom: '1rem', padding: '0.75rem' }}>
          <div style={{ color: 'var(--text-dim)', fontSize: '0.7rem', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
            Your controls (confused):
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.3rem' }}>
            {['up', 'down', 'left', 'right'].map(dir => {
              const actual = scramble[dir];
              const isIdentity = actual === dir;
              return (
                <div key={dir} style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.3rem',
                  fontSize: '0.8rem',
                  color: isIdentity ? 'var(--text-dim)' : 'var(--neon-yellow)',
                }}>
                  <span>{DIR_ARROWS[dir]}</span>
                  <span>→</span>
                  <span style={{ fontWeight: isIdentity ? 400 : 700 }}>
                    {DIR_ARROWS[actual]} {actual}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* D-Pad with scramble labels */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
        {/* UP button */}
        <button
          className="btn btn-secondary"
          onPointerDown={() => send('up')}
          style={{ width: 80, height: 80, borderRadius: '12px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '2px' }}
        >
          <span style={{ fontSize: '1.5rem' }}>▲</span>
          {scramble.up && scramble.up !== 'up' && (
            <span style={{ fontSize: '0.55rem', color: 'var(--neon-yellow)', fontWeight: 700 }}>
              → {DIR_ARROWS[scramble.up]} {scramble.up}
            </span>
          )}
        </button>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {/* LEFT */}
          <button
            className="btn btn-secondary"
            onPointerDown={() => send('left')}
            style={{ width: 80, height: 80, borderRadius: '12px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '2px' }}
          >
            <span style={{ fontSize: '1.5rem' }}>◀</span>
            {scramble.left && scramble.left !== 'left' && (
              <span style={{ fontSize: '0.55rem', color: 'var(--neon-yellow)', fontWeight: 700 }}>
                → {DIR_ARROWS[scramble.left]} {scramble.left}
              </span>
            )}
          </button>

          {/* Center pad */}
          <div style={{ width: 80, height: 80, borderRadius: '12px', background: 'var(--surface)', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem' }}>
            🚶
          </div>

          {/* RIGHT */}
          <button
            className="btn btn-secondary"
            onPointerDown={() => send('right')}
            style={{ width: 80, height: 80, borderRadius: '12px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '2px' }}
          >
            <span style={{ fontSize: '1.5rem' }}>▶</span>
            {scramble.right && scramble.right !== 'right' && (
              <span style={{ fontSize: '0.55rem', color: 'var(--neon-yellow)', fontWeight: 700 }}>
                → {DIR_ARROWS[scramble.right]} {scramble.right}
              </span>
            )}
          </button>
        </div>

        {/* DOWN */}
        <button
          className="btn btn-secondary"
          onPointerDown={() => send('down')}
          style={{ width: 80, height: 80, borderRadius: '12px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '2px' }}
        >
          <span style={{ fontSize: '1.5rem' }}>▼</span>
          {scramble.down && scramble.down !== 'down' && (
            <span style={{ fontSize: '0.55rem', color: 'var(--neon-yellow)', fontWeight: 700 }}>
              → {DIR_ARROWS[scramble.down]} {scramble.down}
            </span>
          )}
        </button>
      </div>
    </div>
  );
}

function MapReaderView({ gameState }) {
  const scramble = gameState?.directionMap || {};
  const maze = gameState?.maze;
  const playerPos = gameState?.playerPos;
  const exitPos = gameState?.exitPos;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, padding: '1rem', alignItems: 'center' }}>
      <div style={{ fontFamily: 'var(--font-heading)', fontSize: '1.4rem', color: 'var(--neon-cyan)', marginBottom: '0.5rem' }}>
        🗺️ MAP READER
      </div>
      <div style={{
        padding: '0.5rem 1rem',
        background: 'rgba(0,212,255,0.15)',
        border: '2px solid var(--neon-cyan)',
        borderRadius: 'var(--radius)',
        color: 'var(--neon-cyan)',
        fontWeight: 700,
        marginBottom: '1rem',
        fontSize: '0.9rem',
        textAlign: 'center',
      }}>
        TELL THEM! Guide the Navigator!
      </div>

      {/* Scramble map (clear view) */}
      <div className="card" style={{ width: '100%', marginBottom: '1rem' }}>
        <div style={{ fontFamily: 'var(--font-heading)', color: 'var(--neon-yellow)', marginBottom: '0.5rem', fontSize: '1rem' }}>
          SCRAMBLE MAP
        </div>
        {['up', 'down', 'left', 'right'].map(dir => {
          const actual = scramble[dir];
          const isIdentity = actual === dir;
          return (
            <div key={dir} style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.3rem 0',
              fontSize: '0.9rem',
              borderBottom: '1px solid rgba(255,255,255,0.05)',
            }}>
              <span style={{ fontSize: '1rem', width: '20px', textAlign: 'center' }}>{DIR_ARROWS[dir]}</span>
              <span style={{ color: 'var(--text-dim)', flex: 1 }}>Press {DIR_LABEL[dir]}</span>
              <span style={{ color: isIdentity ? 'var(--neon-green)' : 'var(--neon-yellow)', fontWeight: 700 }}>
                {DIR_ARROWS[actual] || '?'} {DIR_LABEL[actual] || '?'}
              </span>
            </div>
          );
        })}
      </div>

      {/* Maze grid */}
      {maze && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
          <div style={{ color: 'var(--text-dim)', fontSize: '0.75rem' }}>MAZE LAYOUT</div>
          <MazeGrid maze={maze} playerPos={playerPos} exitPos={exitPos} small />
        </div>
      )}
    </div>
  );
}

function ScramblerView({ gameState, socket }) {
  const scramble = gameState?.directionMap || {};
  const scramblerCooldown = gameState?.scramblerCooldown ?? 0;
  const maxCooldown = gameState?.SCRAMBLER_COOLDOWN ?? 12;
  const cooldownPct = Math.round((scramblerCooldown / maxCooldown) * 100);
  const disabled = scramblerCooldown > 0;

  const doScramble = useCallback((a, b) => {
    if (disabled) return;
    socket.emit('input_event', { type: 'scramble', data: { a, b } });
  }, [disabled, socket]);

  const swaps = [
    { a: 'up', b: 'down', label: `${DIR_ARROWS.up} ↔ ${DIR_ARROWS.down}` },
    { a: 'left', b: 'right', label: `${DIR_ARROWS.left} ↔ ${DIR_ARROWS.right}` },
    { a: 'up', b: 'left', label: `${DIR_ARROWS.up} ↔ ${DIR_ARROWS.left}` },
    { a: 'up', b: 'right', label: `${DIR_ARROWS.up} ↔ ${DIR_ARROWS.right}` },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, padding: '1rem' }}>
      <div style={{ fontFamily: 'var(--font-heading)', fontSize: '1.4rem', color: 'var(--neon-pink)', marginBottom: '0.5rem', textAlign: 'center' }}>
        🔀 SCRAMBLER
      </div>

      {/* Current scramble */}
      <div className="card" style={{ marginBottom: '1rem' }}>
        <div style={{ color: 'var(--text-dim)', fontSize: '0.75rem', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
          Current map
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.3rem' }}>
          {['up', 'down', 'left', 'right'].map(dir => {
            const actual = scramble[dir];
            const isIdentity = actual === dir;
            return (
              <div key={dir} style={{
                fontSize: '0.8rem',
                color: isIdentity ? 'var(--text-dim)' : 'var(--neon-pink)',
                display: 'flex',
                gap: '0.25rem',
                alignItems: 'center',
              }}>
                {DIR_ARROWS[dir]} → <strong>{DIR_ARROWS[actual]}</strong>
              </div>
            );
          })}
        </div>
      </div>

      {/* Cooldown */}
      <div style={{ marginBottom: '1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem' }}>
          <span style={{ color: 'var(--text-dim)', fontSize: '0.8rem' }}>COOLDOWN</span>
          <span style={{ color: disabled ? 'var(--neon-pink)' : 'var(--neon-green)', fontSize: '0.8rem', fontWeight: 700 }}>
            {disabled ? `${scramblerCooldown}s` : 'READY'}
          </span>
        </div>
        <div className="timer-bar">
          <div className="timer-fill" style={{
            width: `${cooldownPct}%`,
            background: disabled ? 'var(--neon-pink)' : 'var(--neon-green)',
            transition: 'width 1s linear',
          }} />
        </div>
      </div>

      {/* Swap buttons */}
      <div className="stack">
        {swaps.map(({ a, b, label }) => (
          <button
            key={`${a}-${b}`}
            className="btn btn-secondary"
            onClick={() => doScramble(a, b)}
            disabled={disabled}
            style={{
              opacity: disabled ? 0.4 : 1,
              cursor: disabled ? 'not-allowed' : 'pointer',
              fontFamily: 'var(--font-heading)',
              fontSize: '1rem',
              letterSpacing: '0.05em',
            }}
          >
            Swap {label}
          </button>
        ))}
      </div>
    </div>
  );
}

function TimerWatcherView({ gameState }) {
  const timeLeft = gameState?.timeLeft ?? 20;
  const scramble = gameState?.directionMap || {};
  const timerColor = timeLeft <= 5 ? '#ff0000' : timeLeft <= 10 ? 'var(--neon-pink)' : timeLeft <= 20 ? 'var(--neon-yellow)' : 'var(--neon-cyan)';
  const isUrgent = timeLeft < 20;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, padding: '1rem', alignItems: 'center' }}>
      <div style={{ fontFamily: 'var(--font-heading)', fontSize: '1.4rem', color: 'var(--neon-yellow)', marginBottom: '0.5rem' }}>
        ⏱️ TIMER WATCHER
      </div>

      {/* Big timer */}
      <div style={{
        textAlign: 'center',
        padding: '2rem',
        marginBottom: '1rem',
      }}>
        <div style={{
          fontFamily: 'var(--font-heading)',
          fontSize: 'clamp(4rem, 15vw, 6rem)',
          color: timerColor,
          animation: timeLeft <= 10 ? 'countdown-flash 0.5s infinite' : 'none',
          lineHeight: 1,
        }}>
          {timeLeft}
        </div>
        <div style={{ color: 'var(--text-dim)', fontSize: '0.85rem' }}>seconds left</div>
      </div>

      {isUrgent && (
        <div style={{
          padding: '0.75rem 1.5rem',
          background: 'rgba(255,0,110,0.2)',
          border: '2px solid var(--neon-pink)',
          borderRadius: 'var(--radius)',
          color: 'var(--neon-pink)',
          fontFamily: 'var(--font-heading)',
          fontSize: '1.5rem',
          letterSpacing: '0.1em',
          animation: 'pulse-glow 0.6s ease-in-out infinite',
          marginBottom: '1rem',
          textAlign: 'center',
        }}>
          HURRY UP!
        </div>
      )}

      {/* Scramble reference */}
      <div className="card" style={{ width: '100%' }}>
        <div style={{ color: 'var(--text-dim)', fontSize: '0.75rem', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
          Scramble reference
        </div>
        {['up', 'down', 'left', 'right'].map(dir => {
          const actual = scramble[dir];
          return (
            <div key={dir} style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              fontSize: '0.85rem',
              padding: '0.25rem 0',
              borderBottom: '1px solid rgba(255,255,255,0.05)',
            }}>
              <span>{DIR_ARROWS[dir]}</span>
              <span style={{ color: 'var(--text-dim)', flex: 1 }}>{dir}</span>
              <span style={{ color: 'var(--neon-yellow)' }}>→ {DIR_ARROWS[actual]} {actual}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function DirectionChaosPlayerView({ gameState, myRole }) {
  const { socket } = useGame();

  return (
    <div className="page" style={{ userSelect: 'none' }}>
      <TimerHeader gameState={gameState} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>
        <div style={{
          padding: '0.5rem 1rem',
          textAlign: 'center',
          color: 'var(--text-dim)',
          fontSize: '0.8rem',
          textTransform: 'uppercase',
          letterSpacing: '0.1em',
        }}>
          Your role: <strong style={{ color: 'var(--text)' }}>{myRole || 'Loading...'}</strong>
        </div>
        {myRole === 'Navigator' && <NavigatorView gameState={gameState} socket={socket} />}
        {myRole === 'Map Reader' && <MapReaderView gameState={gameState} />}
        {myRole === 'Scrambler' && <ScramblerView gameState={gameState} socket={socket} />}
        {myRole === 'Timer Watcher' && <TimerWatcherView gameState={gameState} />}
        {!myRole && (
          <div className="center-screen">
            <div style={{ color: 'var(--text-dim)' }}>Waiting for role assignment...</div>
          </div>
        )}
      </div>
    </div>
  );
}
