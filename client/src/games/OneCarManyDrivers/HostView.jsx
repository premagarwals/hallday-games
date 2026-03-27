// FILE: /home/garuda/Documents/workspace/hallday/client/src/games/OneCarManyDrivers/HostView.jsx
import React, { useEffect, useRef } from 'react';
import { useGame } from '../../App.jsx';

const CELL = 30;
const GRID_W = 7;
const GRID_H = 14;
const CW = CELL * GRID_W;
const CH = CELL * GRID_H;

const ROLE_COLORS = {
  Driver:   'var(--neon-cyan)',
  UpRight:  'var(--neon-cyan)',
  DownLeft: 'var(--neon-green)',
  Obstacle: 'var(--neon-pink)',
};

const ROLE_ICONS = {
  Driver:   '🎮',
  UpRight:  '↑→',
  DownLeft: '↓←',
  Obstacle: '🚧',
};

function drawScene(ctx, gs) {
  // Background road
  ctx.fillStyle = '#1e1e2e';
  ctx.fillRect(0, 0, CW, CH);

  // Lane dividers
  ctx.strokeStyle = 'rgba(255,190,11,0.25)';
  ctx.lineWidth = 1;
  ctx.setLineDash([8, 8]);
  for (let c = 1; c < GRID_W; c++) {
    ctx.beginPath(); ctx.moveTo(c * CELL, 0); ctx.lineTo(c * CELL, CH); ctx.stroke();
  }
  ctx.setLineDash([]);

  // Horizontal ticks
  ctx.strokeStyle = 'rgba(255,255,255,0.04)';
  ctx.lineWidth = 0.5;
  for (let r = 1; r < GRID_H; r++) {
    ctx.beginPath(); ctx.moveTo(0, r * CELL); ctx.lineTo(CW, r * CELL); ctx.stroke();
  }

  // Border
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, CW - 2, CH - 2);

  if (!gs) return;

  // Obstacles
  const obstacles = gs.obstacles || [];
  obstacles.forEach(obs => {
    if (obs.row < 0) return;
    const ox = obs.col * CELL;
    const oy = obs.row * CELL;
    ctx.fillStyle = '#e63946';
    ctx.fillRect(ox + 2, oy + 2, CELL - 4, CELL - 4);
    ctx.fillStyle = '#ff6b6b';
    ctx.fillRect(ox + 6, oy + 6, CELL - 12, CELL - 12);
    ctx.fillStyle = '#ffbe0b';
    ctx.fillRect(ox + 4, oy + 4, CELL - 8, 4);
  });

  // Car
  const car = gs.car || { col: 3, row: 11 };
  const cx = car.col * CELL + CELL / 2;
  const cy = car.row * CELL + CELL / 2;
  ctx.save();
  ctx.translate(cx, cy);
  // Wheels
  ctx.fillStyle = '#222';
  const ww = 4, wh = 8;
  ctx.fillRect(-CELL / 2 + 1, -wh, ww, wh);
  ctx.fillRect(CELL / 2 - ww - 1, -wh, ww, wh);
  ctx.fillRect(-CELL / 2 + 1, 2, ww, wh);
  ctx.fillRect(CELL / 2 - ww - 1, 2, ww, wh);
  // Body
  ctx.fillStyle = '#ffbe0b';
  ctx.shadowColor = 'rgba(255,190,11,0.6)';
  ctx.shadowBlur = 10;
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(-CELL / 2 + 5, -CELL / 2 + 2, CELL - 10, CELL - 4, 4);
  else ctx.rect(-CELL / 2 + 5, -CELL / 2 + 2, CELL - 10, CELL - 4);
  ctx.fill();
  ctx.shadowBlur = 0;
  // Windshield
  ctx.fillStyle = 'rgba(0,210,255,0.75)';
  ctx.fillRect(-CELL / 2 + 7, -CELL / 2 + 4, CELL - 14, 8);
  ctx.restore();
}

export default function OneCarHostView({ gameState, roomState }) {
  useGame();
  const canvasRef = useRef(null);
  const stateRef = useRef(gameState);
  const rafRef = useRef(null);

  useEffect(() => { stateRef.current = gameState; }, [gameState]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    function loop() {
      drawScene(ctx, stateRef.current);
      rafRef.current = requestAnimationFrame(loop);
    }
    rafRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  const players = gameState?.players ? Object.values(gameState.players) : [];
  const timeLeft = gameState?.timeLeft ?? 60;
  const score = gameState?.score ?? 0;
  const crashed = gameState?.crashed;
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
      <div style={{ position: 'fixed', top: '-10%', left: '-10%', width: '55%', height: '55%', background: 'radial-gradient(circle, rgba(255,190,11,0.07) 0%, transparent 65%)', pointerEvents: 'none', zIndex: 0 }} />
      <div style={{ position: 'fixed', bottom: '-10%', right: '-5%', width: '45%', height: '45%', background: 'radial-gradient(circle, rgba(255,0,110,0.05) 0%, transparent 65%)', pointerEvents: 'none', zIndex: 0 }} />
      <div style={{ position: 'fixed', top: '40%', left: '5%', width: '30%', height: '30%', background: 'radial-gradient(circle, rgba(0,212,255,0.04) 0%, transparent 65%)', pointerEvents: 'none', zIndex: 0 }} />

      <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', width: '100%' }}>
        {/* PHD Brand */}
        <div style={{
          display: 'inline-flex', alignItems: 'center', padding: '0.2rem 0.85rem',
          border: '1px solid rgba(255,190,11,0.35)', borderRadius: '999px',
          color: 'var(--neon-yellow)', fontSize: '0.65rem', letterSpacing: '0.18em',
          background: 'rgba(255,190,11,0.06)', fontFamily: 'var(--font-heading)',
        }}>
          PATEL HALL DAY 2026 · B113
        </div>

        <h1 style={{
          fontFamily: 'var(--font-heading)',
          fontSize: 'clamp(1.6rem, 4vw, 2.5rem)',
          color: 'var(--neon-yellow)',
          textShadow: '0 0 30px rgba(255,190,11,0.7)',
          textAlign: 'center',
          margin: 0,
        }}>
          ONE CAR MANY DRIVERS
        </h1>

        {/* Stats */}
        <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ color: 'var(--text-dim)', fontSize: '0.75rem', textTransform: 'uppercase' }}>Time</div>
            <div style={{
              fontFamily: 'var(--font-heading)', fontSize: '2rem', color: timerColor,
              animation: timeLeft <= 5 ? 'countdown-flash 0.5s infinite' : 'none',
            }}>{timeLeft}s</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ color: 'var(--text-dim)', fontSize: '0.75rem', textTransform: 'uppercase' }}>Score</div>
            <div style={{ fontFamily: 'var(--font-heading)', fontSize: '2rem', color: 'var(--neon-cyan)' }}>{score}</div>
          </div>
        </div>

        {/* Canvas */}
        <div style={{ position: 'relative' }}>
          <canvas
            ref={canvasRef}
            width={CW}
            height={CH}
            style={{
              borderRadius: 'var(--radius)',
              border: '2px solid rgba(255,190,11,0.2)',
              display: 'block',
              maxHeight: '60vh',
              width: 'auto',
            }}
          />
          {crashed && (
            <div style={{
              position: 'absolute', inset: 0,
              background: 'rgba(255,0,0,0.45)',
              borderRadius: 'var(--radius)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column',
            }}>
              <div style={{ fontSize: '3rem' }}>💥</div>
              <div style={{
                fontFamily: 'var(--font-heading)', fontSize: '2rem',
                color: '#fff', textShadow: '0 0 20px red',
              }}>CRASH!</div>
            </div>
          )}
        </div>

        {/* Player role cards */}
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center' }}>
          {players.map(p => (
            <div key={p.id} className="card" style={{
              minWidth: '110px', textAlign: 'center',
              borderColor: ROLE_COLORS[p.role] || 'rgba(255,255,255,0.1)', borderWidth: '2px',
            }}>
              <div style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>{ROLE_ICONS[p.role] || '❓'}</div>
              <div style={{ fontWeight: 700, fontSize: '0.85rem' }}>{p.nickname}</div>
              <div style={{ color: ROLE_COLORS[p.role] || 'var(--text-dim)', fontSize: '0.75rem' }}>{p.role}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
