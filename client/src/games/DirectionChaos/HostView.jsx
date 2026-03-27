// FILE: /home/garuda/Documents/workspace/hallday/client/src/games/DirectionChaos/HostView.jsx
import React, { useEffect, useRef } from 'react';
import { useGame } from '../../App.jsx';

const CELL = 30;
const GRID = 10;
const CANVAS_W = GRID * CELL;
const CANVAS_H = GRID * CELL;

const DIR_ARROWS = { up: '▲', down: '▼', left: '◀', right: '▶' };
const DIR_LABEL = { up: 'UP', down: 'DOWN', left: 'LEFT', right: 'RIGHT' };

const ROLE_ICONS = {
  Navigator: '🧭',
  'Map Reader': '🗺️',
  Scrambler: '🔀',
  'Timer Watcher': '⏱️',
};

const ROLE_COLORS = {
  Navigator: 'var(--neon-purple)',
  'Map Reader': 'var(--neon-cyan)',
  Scrambler: 'var(--neon-pink)',
  'Timer Watcher': 'var(--neon-yellow)',
};

function drawMaze(ctx, gs) {
  const maze = gs?.maze || [];
  const playerPos = gs?.playerPos || { x: 1, y: 1 };
  const exitPos = gs?.exitPos || { x: 8, y: 8 };

  // Background
  ctx.fillStyle = '#0a0a0f';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Cells
  for (let r = 0; r < GRID; r++) {
    for (let c = 0; c < GRID; c++) {
      const isWall = maze[r]?.[c] === 1;
      ctx.fillStyle = isWall ? '#1a1a2e' : '#161624';
      ctx.fillRect(c * CELL, r * CELL, CELL, CELL);

      if (!isWall) {
        // Subtle path border
        ctx.strokeStyle = 'rgba(255,255,255,0.03)';
        ctx.lineWidth = 0.5;
        ctx.strokeRect(c * CELL, r * CELL, CELL, CELL);
      }
    }
  }

  // Exit cell glow
  const ex = exitPos.x * CELL;
  const ey = exitPos.y * CELL;
  const exitGrad = ctx.createRadialGradient(ex + CELL / 2, ey + CELL / 2, 2, ex + CELL / 2, ey + CELL / 2, CELL);
  exitGrad.addColorStop(0, 'rgba(6,214,160,0.5)');
  exitGrad.addColorStop(1, 'rgba(6,214,160,0.1)');
  ctx.fillStyle = exitGrad;
  ctx.fillRect(ex, ey, CELL, CELL);

  // Exit emoji
  ctx.font = `${CELL * 0.65}px serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('🚪', ex + CELL / 2, ey + CELL / 2);

  // Player
  const px = playerPos.x * CELL;
  const py = playerPos.y * CELL;
  ctx.font = `${CELL * 0.7}px serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('🚶', px + CELL / 2, py + CELL / 2);
}

export default function DirectionChaosHostView({ gameState, roomState }) {
  useGame();
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    drawMaze(ctx, gameState);
  }, [gameState?.maze, gameState?.playerPos, gameState]);

  const players = gameState?.players ? Object.values(gameState.players) : [];
  const timeLeft = gameState?.timeLeft ?? 20;
  const scramble = gameState?.directionMap || {};
  const scramblerCooldown = gameState?.scramblerCooldown ?? 0;
  const moves = gameState?.moves ?? 0;

  const timerColor = timeLeft <= 5 ? '#ff0000' : timeLeft <= 10 ? 'var(--neon-pink)' : timeLeft <= 20 ? 'var(--neon-yellow)' : 'var(--neon-cyan)';

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--bg)',
      display: 'flex',
      flexDirection: 'column',
      padding: '1.5rem',
      gap: '1rem',
      position: 'relative',
    }}>
      {/* Ambient glows */}
      <div style={{ position: 'fixed', top: '-10%', right: '-10%', width: '55%', height: '55%', background: 'radial-gradient(circle, rgba(191,90,242,0.06) 0%, transparent 65%)', pointerEvents: 'none', zIndex: 0 }} />
      <div style={{ position: 'fixed', bottom: '-10%', left: '-5%', width: '45%', height: '45%', background: 'radial-gradient(circle, rgba(0,212,255,0.05) 0%, transparent 65%)', pointerEvents: 'none', zIndex: 0 }} />
      <div style={{ position: 'fixed', top: '40%', left: '10%', width: '30%', height: '30%', background: 'radial-gradient(circle, rgba(255,190,11,0.03) 0%, transparent 65%)', pointerEvents: 'none', zIndex: 0 }} />

      {/* PHD Brand */}
      <div style={{ display: 'flex', justifyContent: 'center', position: 'relative', zIndex: 1 }}>
        <div style={{
          display: 'inline-flex', alignItems: 'center', padding: '0.2rem 0.85rem',
          border: '1px solid rgba(191,90,242,0.35)', borderRadius: '999px',
          color: 'var(--neon-purple)', fontSize: '0.65rem', letterSpacing: '0.18em',
          background: 'rgba(191,90,242,0.06)', fontFamily: 'var(--font-heading)',
        }}>
          PATEL HALL DAY 2026 · B113
        </div>
      </div>

      <h1 style={{
        fontFamily: 'var(--font-heading)',
        fontSize: 'clamp(1.6rem, 4vw, 2.5rem)',
        color: 'var(--neon-purple)',
        textShadow: '0 0 30px rgba(191,90,242,0.7)',
        textAlign: 'center',
        position: 'relative', zIndex: 1,
        margin: 0,
      }}>
        🧭 DIRECTION CHAOS
      </h1>

      {/* Main content: two panels */}
      <div style={{
        display: 'flex',
        gap: '1.5rem',
        alignItems: 'flex-start',
        flexWrap: 'wrap',
        justifyContent: 'center',
        position: 'relative', zIndex: 1,
      }}>
        {/* Left: Maze canvas */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}>
          <canvas
            ref={canvasRef}
            width={CANVAS_W}
            height={CANVAS_H}
            style={{
              borderRadius: 'var(--radius)',
              border: '2px solid rgba(191,90,242,0.3)',
              display: 'block',
              maxWidth: '100%',
            }}
          />
          <div style={{ color: 'var(--text-dim)', fontSize: '0.8rem' }}>
            Moves: <strong style={{ color: 'var(--text)' }}>{moves}</strong>
          </div>
        </div>

        {/* Right: Info panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', minWidth: '220px', flex: 1, maxWidth: '340px' }}>
          {/* Timer */}
          <div className="card" style={{ textAlign: 'center', borderColor: timerColor }}>
            <div style={{ color: 'var(--text-dim)', fontSize: '0.75rem', textTransform: 'uppercase', marginBottom: '0.25rem' }}>
              Time Left
            </div>
            <div style={{
              fontFamily: 'var(--font-heading)',
              fontSize: '3rem',
              color: timerColor,
              animation: timeLeft <= 10 ? 'countdown-flash 0.5s infinite' : 'none',
            }}>
              {timeLeft}s
            </div>
          </div>

          {/* Scramble map */}
          <div className="card">
            <div style={{ fontFamily: 'var(--font-heading)', color: 'var(--neon-yellow)', marginBottom: '0.75rem', fontSize: '1.1rem' }}>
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
                  padding: '0.4rem 0',
                  borderBottom: '1px solid rgba(255,255,255,0.05)',
                  fontSize: '0.95rem',
                }}>
                  <span style={{ width: '24px', textAlign: 'center', fontSize: '1rem' }}>{DIR_ARROWS[dir]}</span>
                  <span style={{ color: 'var(--text-dim)', fontSize: '0.8rem' }}>Press {DIR_LABEL[dir]}</span>
                  <span style={{ marginLeft: 'auto', color: 'var(--text-dim)' }}>→</span>
                  <span style={{
                    fontSize: '1rem',
                    color: isIdentity ? 'var(--neon-green)' : 'var(--neon-yellow)',
                    fontWeight: 700,
                  }}>
                    {DIR_ARROWS[actual] || '?'} {DIR_LABEL[actual] || '?'}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Scrambler cooldown */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <span style={{ color: 'var(--text-dim)', fontSize: '0.8rem' }}>SCRAMBLER COOLDOWN</span>
              <span style={{ color: scramblerCooldown > 0 ? 'var(--neon-pink)' : 'var(--neon-green)', fontSize: '0.8rem', fontWeight: 700 }}>
                {scramblerCooldown > 0 ? `${scramblerCooldown}s` : 'READY'}
              </span>
            </div>
            <div className="timer-bar">
              <div className="timer-fill" style={{
                width: `${Math.round((scramblerCooldown / 12) * 100)}%`,
                background: scramblerCooldown > 0 ? 'var(--neon-pink)' : 'var(--neon-green)',
                transition: 'width 1s linear',
              }} />
            </div>
          </div>

          {/* Player role cards */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {players.map(p => (
              <div key={p.id} className="card" style={{
                flex: '1 1 100px',
                textAlign: 'center',
                padding: '0.75rem',
                borderColor: ROLE_COLORS[p.role] || 'rgba(255,255,255,0.1)',
                borderWidth: '2px',
              }}>
                <div style={{ fontSize: '1.2rem', marginBottom: '0.2rem' }}>{ROLE_ICONS[p.role] || '❓'}</div>
                <div style={{ fontWeight: 700, fontSize: '0.8rem' }}>{p.nickname}</div>
                <div style={{ color: ROLE_COLORS[p.role] || 'var(--text-dim)', fontSize: '0.7rem' }}>{p.role}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
