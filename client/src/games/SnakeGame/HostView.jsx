// FILE: /home/garuda/Documents/workspace/hallday/client/src/games/SnakeGame/HostView.jsx
import React, { useEffect, useRef } from 'react';
import { useGame } from '../../App.jsx';

const CELL = 20;
const GRID = 20;
const W = GRID * CELL;
const H = GRID * CELL;

const ROLE_ICONS = {
  Snake: '🐍',
  Runner: '🏃',
};

const ROLE_COLORS = {
  Snake: 'var(--neon-green)',
  Runner: 'var(--neon-cyan)',
};

function drawCanvas(ctx, gs) {
  // Background
  ctx.fillStyle = '#0a0a0f';
  ctx.fillRect(0, 0, W, H);

  // Grid lines
  ctx.strokeStyle = 'rgba(255,255,255,0.05)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= GRID; i++) {
    ctx.beginPath(); ctx.moveTo(i * CELL, 0); ctx.lineTo(i * CELL, H); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i * CELL); ctx.lineTo(W, i * CELL); ctx.stroke();
  }

  // Obstacles
  (gs?.obstacles || []).forEach(obs => {
    ctx.fillStyle = '#457b9d';
    ctx.beginPath();
    ctx.roundRect(obs.x * CELL + 1, obs.y * CELL + 1, CELL - 2, CELL - 2, 2);
    ctx.fill();
  });

  // Runners
  const runners = gs?.runners || {};
  Object.values(runners).forEach((r, idx) => {
    const RUNNER_COLORS = ['#00d4ff', '#ffbe0b', '#bf5af2', '#ff6b6b', '#f8f9fa'];
    const color = RUNNER_COLORS[idx % RUNNER_COLORS.length];
    const rx = r.x * CELL;
    const ry = r.y * CELL;
    if (!r.alive) {
      ctx.strokeStyle = 'rgba(128,128,128,0.5)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(rx + 3, ry + 3); ctx.lineTo(rx + CELL - 3, ry + CELL - 3); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(rx + CELL - 3, ry + 3); ctx.lineTo(rx + 3, ry + CELL - 3); ctx.stroke();
    } else {
      ctx.fillStyle = color + 'cc';
      ctx.fillRect(rx + 2, ry + 2, CELL - 4, CELL - 4);
    }
  });

  // Snake body
  const body = gs?.snake?.body || [];
  const len = body.length;

  body.forEach((seg, i) => {
    const t = len > 1 ? i / (len - 1) : 0;
    const alpha = 0.9 - t * 0.6;
    const r = Math.round(6 * (1 - t * 0.5));
    const g = Math.round(214 * (1 - t * 0.3));
    const b = Math.round(160 * (1 - t * 0.3));
    ctx.fillStyle = i === 0 ? '#06d6a0' : `rgba(${r},${g},${b},${alpha})`;

    const padding = i === 0 ? 1 : 2;
    ctx.beginPath();
    ctx.roundRect(
      seg.x * CELL + padding,
      seg.y * CELL + padding,
      CELL - padding * 2,
      CELL - padding * 2,
      i === 0 ? 5 : 3
    );
    ctx.fill();
  });

  // Snake head eyes
  if (body.length > 0) {
    const head = body[0];
    const dir = gs?.snake?.direction || 'right';
    const hx = head.x * CELL + CELL / 2;
    const hy = head.y * CELL + CELL / 2;

    const eyeOffsets = {
      right: [{ ex: 4, ey: -3 }, { ex: 4, ey: 3 }],
      left: [{ ex: -4, ey: -3 }, { ex: -4, ey: 3 }],
      up: [{ ex: -3, ey: -4 }, { ex: 3, ey: -4 }],
      down: [{ ex: -3, ey: 4 }, { ex: 3, ey: 4 }],
    };

    const eyes = eyeOffsets[dir] || eyeOffsets.right;
    ctx.fillStyle = '#fff';
    eyes.forEach(({ ex, ey }) => {
      ctx.beginPath();
      ctx.arc(hx + ex, hy + ey, 2.5, 0, Math.PI * 2);
      ctx.fill();
    });

    // Pupils
    ctx.fillStyle = '#000';
    eyes.forEach(({ ex, ey }) => {
      ctx.beginPath();
      ctx.arc(hx + ex * 1.1, hy + ey * 1.1, 1.2, 0, Math.PI * 2);
      ctx.fill();
    });
  }
}

export default function SnakeHostView({ gameState, roomState }) {
  useGame();
  const canvasRef = useRef(null);
  const stateRef = useRef(gameState);
  const rafRef = useRef(null);

  useEffect(() => {
    stateRef.current = gameState;
  }, [gameState]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    function loop() {
      drawCanvas(ctx, stateRef.current);
      rafRef.current = requestAnimationFrame(loop);
    }

    rafRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  const players = gameState?.players ? Object.values(gameState.players) : [];
  const timeLeft = gameState?.timeLeft ?? 20;
  const score = gameState?.score ?? 0;
  const snakeLen = gameState?.snake?.body?.length ?? 3;
  const alive = gameState?.alive !== false;
  const runners = gameState?.runners ? Object.values(gameState.runners) : [];
  const aliveRunners = runners.filter(r => r.alive).length;
  const timerColor = timeLeft <= 5 ? 'var(--neon-pink)' : timeLeft <= 15 ? 'var(--neon-yellow)' : 'var(--neon-cyan)';

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--bg)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      padding: '1.5rem',
      gap: '1rem',
      position: 'relative',
    }}>
      {/* Ambient glows */}
      <div style={{ position: 'fixed', top: '-10%', left: '-5%', width: '50%', height: '50%', background: 'radial-gradient(circle, rgba(6,214,160,0.06) 0%, transparent 65%)', pointerEvents: 'none', zIndex: 0 }} />
      <div style={{ position: 'fixed', bottom: '-10%', right: '-5%', width: '45%', height: '45%', background: 'radial-gradient(circle, rgba(255,0,110,0.05) 0%, transparent 65%)', pointerEvents: 'none', zIndex: 0 }} />
      <div style={{ position: 'fixed', top: '45%', right: '10%', width: '30%', height: '30%', background: 'radial-gradient(circle, rgba(0,212,255,0.04) 0%, transparent 65%)', pointerEvents: 'none', zIndex: 0 }} />

      <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', width: '100%' }}>
        {/* PHD Brand */}
        <div style={{
          display: 'inline-flex', alignItems: 'center', padding: '0.2rem 0.85rem',
          border: '1px solid rgba(6,214,160,0.35)', borderRadius: '999px',
          color: 'var(--neon-green)', fontSize: '0.65rem', letterSpacing: '0.18em',
          background: 'rgba(6,214,160,0.06)', fontFamily: 'var(--font-heading)',
        }}>
          PATEL HALL DAY 2026 · B113
        </div>

        <h1 style={{
          fontFamily: 'var(--font-heading)',
          fontSize: 'clamp(1.6rem, 4vw, 2.5rem)',
          color: 'var(--neon-green)',
          textShadow: '0 0 30px rgba(6,214,160,0.7)',
          textAlign: 'center',
          margin: 0,
        }}>
          🐍 1 VS MANY SNAKE
        </h1>

        {/* Stats */}
        <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', justifyContent: 'center' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ color: 'var(--text-dim)', fontSize: '0.75rem', textTransform: 'uppercase' }}>Time</div>
            <div style={{ fontFamily: 'var(--font-heading)', fontSize: '1.8rem', color: timerColor }}>{timeLeft}s</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ color: 'var(--text-dim)', fontSize: '0.75rem', textTransform: 'uppercase' }}>Score</div>
            <div style={{ fontFamily: 'var(--font-heading)', fontSize: '1.8rem', color: 'var(--neon-yellow)' }}>{score}</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ color: 'var(--text-dim)', fontSize: '0.75rem', textTransform: 'uppercase' }}>Length</div>
            <div style={{ fontFamily: 'var(--font-heading)', fontSize: '1.8rem', color: 'var(--neon-green)' }}>{snakeLen}</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ color: 'var(--text-dim)', fontSize: '0.75rem', textTransform: 'uppercase' }}>Runners</div>
            <div style={{ fontFamily: 'var(--font-heading)', fontSize: '1.8rem', color: 'var(--neon-cyan)' }}>{aliveRunners}/{runners.length}</div>
          </div>
        </div>

      {/* Canvas */}
      <div style={{ position: 'relative', zIndex: 1 }}>
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          style={{
            borderRadius: 'var(--radius)',
            border: `2px solid ${alive ? 'rgba(6,214,160,0.3)' : 'rgba(255,0,110,0.5)'}`,
            display: 'block',
            maxWidth: '100%',
            imageRendering: 'pixelated',
          }}
        />

        {/* Alive/Dead overlay */}
        {!alive && (
          <div style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(255,0,0,0.3)',
            borderRadius: 'var(--radius)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'column',
          }}>
            <div style={{ fontSize: '3rem' }}>💀</div>
            <div style={{
              fontFamily: 'var(--font-heading)',
              fontSize: '2rem',
              color: 'var(--neon-pink)',
              textShadow: '0 0 20px rgba(255,0,110,0.8)',
            }}>SNAKE DIED</div>
          </div>
        )}
      </div>

      {/* Status badge */}
      <div style={{
        padding: '0.4rem 1rem',
        background: alive ? 'rgba(6,214,160,0.15)' : 'rgba(255,0,110,0.15)',
        border: `2px solid ${alive ? 'var(--neon-green)' : 'var(--neon-pink)'}`,
        borderRadius: '999px',
        fontFamily: 'var(--font-heading)',
        fontSize: '1rem',
        color: alive ? 'var(--neon-green)' : 'var(--neon-pink)',
        position: 'relative', zIndex: 1,
      }}>
        {alive ? '🟢 SNAKE IS ALIVE' : '🔴 SNAKE DIED'}
      </div>

      {/* Player role cards */}
      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center', position: 'relative', zIndex: 1 }}>
        {players.map(p => (
          <div key={p.id} className="card" style={{
            minWidth: '110px',
            textAlign: 'center',
            borderColor: ROLE_COLORS[p.role] || 'rgba(255,255,255,0.1)',
            borderWidth: '2px',
          }}>
            <div style={{ fontSize: '1.4rem', marginBottom: '0.2rem' }}>{ROLE_ICONS[p.role] || '❓'}</div>
            <div style={{ fontWeight: 700, fontSize: '0.85rem' }}>{p.nickname}</div>
            <div style={{ color: ROLE_COLORS[p.role] || 'var(--text-dim)', fontSize: '0.75rem' }}>{p.role}</div>
          </div>
        ))}
      </div>
      </div>
    </div>
  );
}
