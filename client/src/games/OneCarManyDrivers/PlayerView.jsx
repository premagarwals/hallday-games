// FILE: /home/garuda/Documents/workspace/hallday/client/src/games/OneCarManyDrivers/PlayerView.jsx
import React, { useEffect, useRef, useCallback } from 'react';
import { useGame } from '../../App.jsx';

const CELL = 32;
const GRID_W = 7;
const GRID_H = 14;
const CW = CELL * GRID_W;   // 224
const CH = CELL * GRID_H;   // 448

function drawGrid(ctx, gs) {
  // Background
  ctx.fillStyle = '#0a0a12';
  ctx.fillRect(0, 0, CW, CH);

  // Road surface (all grid is road)
  ctx.fillStyle = '#1e1e2e';
  ctx.fillRect(0, 0, CW, CH);

  // Grid lines (lane dividers)
  ctx.strokeStyle = 'rgba(255,190,11,0.2)';
  ctx.lineWidth = 1;
  ctx.setLineDash([8, 8]);
  for (let c = 1; c < GRID_W; c++) {
    ctx.beginPath(); ctx.moveTo(c * CELL, 0); ctx.lineTo(c * CELL, CH); ctx.stroke();
  }
  ctx.setLineDash([]);

  // Horizontal tick marks
  ctx.strokeStyle = 'rgba(255,255,255,0.05)';
  ctx.lineWidth = 0.5;
  for (let r = 1; r < GRID_H; r++) {
    ctx.beginPath(); ctx.moveTo(0, r * CELL); ctx.lineTo(CW, r * CELL); ctx.stroke();
  }

  // Border
  ctx.strokeStyle = 'rgba(255,255,255,0.3)';
  ctx.lineWidth = 2;
  ctx.setLineDash([]);
  ctx.strokeRect(1, 1, CW - 2, CH - 2);

  if (!gs) return;

  // Obstacles
  const obstacles = gs.obstacles || [];
  obstacles.forEach(obs => {
    if (obs.row < 0) return; // not yet on screen
    const ox = obs.col * CELL;
    const oy = obs.row * CELL;
    // Red obstacle block
    ctx.fillStyle = '#e63946';
    ctx.fillRect(ox + 2, oy + 2, CELL - 4, CELL - 4);
    // Inner detail
    ctx.fillStyle = '#ff6b6b';
    ctx.fillRect(ox + 6, oy + 6, CELL - 12, CELL - 12);
    // Warning stripes
    ctx.fillStyle = '#ffbe0b';
    ctx.fillRect(ox + 4, oy + 4, CELL - 8, 4);
  });

  // Car (top-down, facing up)
  const car = gs.car || { col: 3, row: 11 };
  const cx = car.col * CELL + CELL / 2;
  const cy = car.row * CELL + CELL / 2;
  ctx.save();
  ctx.translate(cx, cy);
  // Wheels
  ctx.fillStyle = '#222';
  const ww = 5, wh = 9;
  ctx.fillRect(-CELL/2 + 1, -wh, ww, wh);        // front-left
  ctx.fillRect(CELL/2 - ww - 1, -wh, ww, wh);    // front-right
  ctx.fillRect(-CELL/2 + 1, 2, ww, wh);           // rear-left
  ctx.fillRect(CELL/2 - ww - 1, 2, ww, wh);       // rear-right
  // Body
  ctx.fillStyle = '#ffbe0b';
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(-CELL/2 + 5, -CELL/2 + 2, CELL - 10, CELL - 4, 4);
  else ctx.rect(-CELL/2 + 5, -CELL/2 + 2, CELL - 10, CELL - 4);
  ctx.fill();
  // Windshield
  ctx.fillStyle = 'rgba(0,210,255,0.75)';
  ctx.fillRect(-CELL/2 + 8, -CELL/2 + 4, CELL - 16, 9);
  // Rear window
  ctx.fillStyle = 'rgba(0,210,255,0.4)';
  ctx.fillRect(-CELL/2 + 8, CELL/2 - 11, CELL - 16, 6);
  ctx.restore();
}

function GridCanvas({ gameState }) {
  const canvasRef = useRef(null);
  const gsRef = useRef(gameState);

  useEffect(() => { gsRef.current = gameState; }, [gameState]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let rafId;
    function loop() {
      drawGrid(ctx, gsRef.current);
      rafId = requestAnimationFrame(loop);
    }
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      width={CW}
      height={CH}
      style={{
        width: '100%',
        maxWidth: `${CW}px`,
        height: 'auto',
        display: 'block',
        borderRadius: '6px',
        border: '1px solid rgba(255,255,255,0.1)',
      }}
    />
  );
}

function TimerHeader({ gameState }) {
  const timeLeft = gameState?.timeLeft ?? 60;
  const score = gameState?.score ?? 0;
  const timerColor = timeLeft <= 5 ? 'var(--neon-pink)' : timeLeft <= 15 ? 'var(--neon-yellow)' : 'var(--neon-cyan)';
  return (
    <div style={{
      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      padding: '0.6rem 1rem', background: 'var(--surface)',
      borderBottom: '1px solid rgba(255,255,255,0.08)',
    }}>
      <div style={{ fontFamily: 'var(--font-heading)', fontSize: '1.3rem', color: timerColor }}>
        {timeLeft}s
      </div>
      <div style={{ fontFamily: 'var(--font-heading)', fontSize: '1rem', color: 'var(--neon-yellow)' }}>
        {score} pts
      </div>
    </div>
  );
}

// 2-player fallback: all 4 directions
function DriverView({ socket }) {
  const send = useCallback((dir) => {
    socket.emit('input_event', { type: 'move', data: dir });
  }, [socket]);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '0.5rem', gap: '0.4rem' }}>
      <div style={{ fontFamily: 'var(--font-heading)', fontSize: '1rem', color: 'var(--neon-cyan)', marginBottom: '0.25rem' }}>
        DRIVER — ALL DIRECTIONS
      </div>
      <button className="btn btn-secondary" onPointerDown={() => send('up')}
        style={{ width: 70, height: 55, fontSize: '1.4rem', borderRadius: '10px' }}>&#9650;</button>
      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <button className="btn btn-secondary" onPointerDown={() => send('left')}
          style={{ width: 70, height: 55, fontSize: '1.4rem', borderRadius: '10px' }}>&#9664;</button>
        <div style={{ width: 70, height: 55 }} />
        <button className="btn btn-secondary" onPointerDown={() => send('right')}
          style={{ width: 70, height: 55, fontSize: '1.4rem', borderRadius: '10px' }}>&#9654;</button>
      </div>
      <button className="btn btn-secondary" onPointerDown={() => send('down')}
        style={{ width: 70, height: 55, fontSize: '1.4rem', borderRadius: '10px' }}>&#9660;</button>
    </div>
  );
}

// 3+ players: UP + RIGHT only
function UpRightView({ socket }) {
  const send = useCallback((dir) => {
    socket.emit('input_event', { type: 'move', data: dir });
  }, [socket]);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '0.5rem', gap: '0.75rem' }}>
      <div style={{ fontFamily: 'var(--font-heading)', fontSize: '1rem', color: 'var(--neon-cyan)' }}>
        YOU CONTROL: UP + RIGHT
      </div>
      <div style={{ color: 'var(--text-dim)', fontSize: '0.78rem', textAlign: 'center' }}>
        Your partner controls DOWN + LEFT
      </div>
      <button className="btn btn-cyan" onPointerDown={() => send('up')}
        style={{ width: '80%', minHeight: 90, fontSize: '2.5rem', borderRadius: '12px' }}>&#9650; UP</button>
      <button className="btn btn-cyan" onPointerDown={() => send('right')}
        style={{ width: '80%', minHeight: 90, fontSize: '2.5rem', borderRadius: '12px' }}>&#9654; RIGHT</button>
    </div>
  );
}

// 3+ players: DOWN + LEFT only
function DownLeftView({ socket }) {
  const send = useCallback((dir) => {
    socket.emit('input_event', { type: 'move', data: dir });
  }, [socket]);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '0.5rem', gap: '0.75rem' }}>
      <div style={{ fontFamily: 'var(--font-heading)', fontSize: '1rem', color: 'var(--neon-green)' }}>
        YOU CONTROL: DOWN + LEFT
      </div>
      <div style={{ color: 'var(--text-dim)', fontSize: '0.78rem', textAlign: 'center' }}>
        Your partner controls UP + RIGHT
      </div>
      <button className="btn btn-green" onPointerDown={() => send('down')}
        style={{ width: '80%', minHeight: 90, fontSize: '2.5rem', borderRadius: '12px' }}>&#9660; DOWN</button>
      <button className="btn btn-green" onPointerDown={() => send('left')}
        style={{ width: '80%', minHeight: 90, fontSize: '2.5rem', borderRadius: '12px' }}>&#9664; LEFT</button>
    </div>
  );
}

function ObstacleView({ socket }) {
  const send = useCallback((dir) => {
    socket.emit('input_event', { type: 'obs_move', data: dir });
  }, [socket]);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '0.5rem', gap: '0.5rem' }}>
      <div style={{ fontFamily: 'var(--font-heading)', fontSize: '1rem', color: 'var(--neon-pink)' }}>
        OBSTACLE — CRUSH THEM
      </div>
      <div style={{ color: 'var(--text-dim)', fontSize: '0.75rem', marginBottom: '0.25rem' }}>
        No going back — left, right, forward only
      </div>
      <button className="btn btn-primary" onPointerDown={() => send('down')}
        style={{ width: '70%', minHeight: 80, fontSize: '2rem', borderRadius: '10px' }}>&#9660; FORWARD</button>
      <div style={{ display: 'flex', gap: '0.75rem' }}>
        <button className="btn btn-primary" onPointerDown={() => send('left')}
          style={{ width: 110, minHeight: 70, fontSize: '2rem', borderRadius: '10px' }}>&#9664;</button>
        <button className="btn btn-primary" onPointerDown={() => send('right')}
          style={{ width: 110, minHeight: 70, fontSize: '2rem', borderRadius: '10px' }}>&#9654;</button>
      </div>
    </div>
  );
}

export default function OneCarPlayerView({ gameState, myRole }) {
  const { socket } = useGame();

  return (
    <div className="page" style={{ userSelect: 'none' }}>
      <TimerHeader gameState={gameState} />
      <div style={{ display: 'flex', justifyContent: 'center', padding: '0.4rem 0', flexShrink: 0 }}>
        <GridCanvas gameState={gameState} />
      </div>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', overflowY: 'auto' }}>
        <div style={{ color: 'var(--text-dim)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.3rem' }}>
          Role: <strong style={{ color: 'var(--text)' }}>{myRole || '...'}</strong>
        </div>
        {myRole === 'Driver'   && <DriverView socket={socket} />}
        {myRole === 'UpRight'  && <UpRightView socket={socket} />}
        {myRole === 'DownLeft' && <DownLeftView socket={socket} />}
        {myRole === 'Obstacle' && <ObstacleView socket={socket} />}
        {!myRole && <div style={{ color: 'var(--text-dim)' }}>Waiting for role...</div>}
      </div>
    </div>
  );
}
