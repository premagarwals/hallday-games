// FILE: /home/garuda/Documents/workspace/hallday/client/src/games/SnakeGame/PlayerView.jsx
import React, { useEffect, useRef, useCallback } from 'react';
import { useGame } from '../../App.jsx';

const CELL = 15; // px per grid cell
const GRID = 20;
const CANVAS_SIZE = CELL * GRID; // 300px

const RUNNER_COLORS = ['#00d4ff', '#ffbe0b', '#bf5af2', '#ff6b6b', '#f8f9fa'];

function drawSnakeGame(ctx, gs, myId) {
  if (!gs) return;
  const W = CANVAS_SIZE, H = CANVAS_SIZE;

  // Background
  ctx.fillStyle = '#0a0a0f';
  ctx.fillRect(0, 0, W, H);

  // Grid lines (subtle)
  ctx.strokeStyle = 'rgba(255,255,255,0.04)';
  ctx.lineWidth = 0.5;
  for (let i = 0; i <= GRID; i++) {
    ctx.beginPath(); ctx.moveTo(i * CELL, 0); ctx.lineTo(i * CELL, H); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i * CELL); ctx.lineTo(W, i * CELL); ctx.stroke();
  }

  // Border
  ctx.strokeStyle = 'rgba(255,255,255,0.3)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, W - 2, H - 2);

  // Snake body
  const body = gs.snake?.body || [];
  body.forEach((seg, i) => {
    const alpha = Math.max(0.3, 1 - i / body.length);
    ctx.fillStyle = i === 0
      ? '#06d6a0'
      : `rgba(6, 214, 160, ${alpha})`;
    ctx.fillRect(seg.x * CELL + 1, seg.y * CELL + 1, CELL - 2, CELL - 2);
  });
  // Snake head eyes
  if (body.length > 0) {
    const h = body[0];
    ctx.fillStyle = '#000';
    const dir = gs.snake?.direction || 'right';
    if (dir === 'right' || dir === 'left') {
      const ex = dir === 'right' ? h.x * CELL + CELL - 4 : h.x * CELL + 3;
      ctx.beginPath(); ctx.arc(ex, h.y * CELL + 4, 2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(ex, h.y * CELL + CELL - 4, 2, 0, Math.PI * 2); ctx.fill();
    } else {
      const ey = dir === 'down' ? h.y * CELL + CELL - 4 : h.y * CELL + 3;
      ctx.beginPath(); ctx.arc(h.x * CELL + 4, ey, 2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(h.x * CELL + CELL - 4, ey, 2, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Runners
  const runners = gs.runners || {};
  const runnerIds = Object.keys(runners);
  runnerIds.forEach((id, idx) => {
    const r = runners[id];
    const color = RUNNER_COLORS[idx % RUNNER_COLORS.length];
    const rx = r.x * CELL;
    const ry = r.y * CELL;

    if (!r.alive) {
      // Dead runner: gray X
      ctx.strokeStyle = 'rgba(128,128,128,0.5)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(rx + 3, ry + 3); ctx.lineTo(rx + CELL - 3, ry + CELL - 3); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(rx + CELL - 3, ry + 3); ctx.lineTo(rx + 3, ry + CELL - 3); ctx.stroke();
      return;
    }

    // Alive runner
    const isMe = id === myId;
    ctx.fillStyle = isMe ? color : color + '99';
    ctx.fillRect(rx + 2, ry + 2, CELL - 4, CELL - 4);

    // Ring for self
    if (isMe) {
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(rx + 1, ry + 1, CELL - 2, CELL - 2);
    }
  });
}

function SnakeCanvas({ gameState, myId }) {
  const canvasRef = useRef(null);
  const gsRef = useRef(gameState);

  useEffect(() => { gsRef.current = gameState; }, [gameState]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let rafId;

    function loop() {
      drawSnakeGame(ctx, gsRef.current, myId);
      rafId = requestAnimationFrame(loop);
    }
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [myId]);

  return (
    <canvas
      ref={canvasRef}
      width={CANVAS_SIZE}
      height={CANVAS_SIZE}
      style={{
        width: '100%',
        maxWidth: `${CANVAS_SIZE}px`,
        height: 'auto',
        display: 'block',
        borderRadius: '4px',
        border: '1px solid rgba(255,255,255,0.1)',
      }}
    />
  );
}

function DPad({ onDirection, label, color }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
      {label && (
        <div style={{
          fontFamily: 'var(--font-heading)',
          fontSize: '1.1rem',
          color: color || 'var(--neon-green)',
          marginBottom: '4px',
          textAlign: 'center',
        }}>{label}</div>
      )}
      <button className="btn btn-secondary" onPointerDown={() => onDirection('up')}
        style={{ width: 60, height: 60, fontSize: '1.4rem', borderRadius: '10px' }}>▲</button>
      <div style={{ display: 'flex', gap: '4px' }}>
        <button className="btn btn-secondary" onPointerDown={() => onDirection('left')}
          style={{ width: 60, height: 60, fontSize: '1.4rem', borderRadius: '10px' }}>◀</button>
        <div style={{ width: 60, height: 60 }} />
        <button className="btn btn-secondary" onPointerDown={() => onDirection('right')}
          style={{ width: 60, height: 60, fontSize: '1.4rem', borderRadius: '10px' }}>▶</button>
      </div>
      <button className="btn btn-secondary" onPointerDown={() => onDirection('down')}
        style={{ width: 60, height: 60, fontSize: '1.4rem', borderRadius: '10px' }}>▼</button>
    </div>
  );
}

export default function SnakePlayerView({ gameState, myRole }) {
  const { socket } = useGame();
  const myId = socket?.id;

  const timeLeft = gameState?.timeLeft ?? 20;
  const score = gameState?.score ?? 0;
  const bodyLen = gameState?.snake?.body?.length ?? 3;
  const timerColor = timeLeft <= 5 ? 'var(--neon-pink)' : timeLeft <= 15 ? 'var(--neon-yellow)' : 'var(--neon-cyan)';

  const myRunner = myId && gameState?.runners?.[myId];
  const isEaten = myRole === 'Runner' && myRunner && !myRunner.alive;
  const totalRunners = gameState?.runners ? Object.keys(gameState.runners).length : 0;
  const aliveRunners = gameState?.runners ? Object.values(gameState.runners).filter(r => r.alive).length : 0;

  const sendDir = useCallback((dir) => {
    socket.emit('input_event', { type: 'direction', data: dir });
  }, [socket]);

  const sendMove = useCallback((dir) => {
    socket.emit('input_event', { type: 'move', data: dir });
  }, [socket]);

  return (
    <div className="page" style={{ userSelect: 'none', background: 'var(--bg)' }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '0.6rem 1rem',
        background: 'var(--surface)',
        borderBottom: '1px solid rgba(255,255,255,0.08)',
        flexShrink: 0,
      }}>
        <div style={{ fontFamily: 'var(--font-heading)', fontSize: '1.3rem', color: timerColor }}>
          {timeLeft}s
        </div>
        <div style={{ fontFamily: 'var(--font-heading)', fontSize: '1rem', color: 'var(--neon-green)' }}>
          LEN {bodyLen}
        </div>
        <div style={{ fontFamily: 'var(--font-heading)', fontSize: '1rem', color: 'var(--neon-yellow)' }}>
          {score} pts
        </div>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>
          {aliveRunners}/{totalRunners} alive
        </div>
      </div>

      {/* Canvas */}
      <div style={{ display: 'flex', justifyContent: 'center', padding: '0.5rem', flexShrink: 0 }}>
        <SnakeCanvas gameState={gameState} myId={myId} />
      </div>

      {/* Role label */}
      <div style={{
        textAlign: 'center',
        padding: '0.25rem',
        color: myRole === 'Snake' ? 'var(--neon-green)' : isEaten ? 'var(--neon-pink)' : 'var(--neon-cyan)',
        fontFamily: 'var(--font-heading)',
        fontSize: '0.9rem',
        flexShrink: 0,
      }}>
        {myRole === 'Snake' ? 'YOU ARE THE SNAKE' : isEaten ? 'YOU WERE EATEN' : 'RUNNER — ESCAPE!'}
      </div>

      {/* Controls */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0.5rem' }}>
        {myRole === 'Snake' && (
          <DPad onDirection={sendDir} label="STEER SNAKE" color="var(--neon-green)" />
        )}
        {myRole === 'Runner' && !isEaten && (
          <DPad onDirection={sendMove} label="ESCAPE!" color="var(--neon-cyan)" />
        )}
        {myRole === 'Runner' && isEaten && (
          <div style={{
            textAlign: 'center',
            padding: '1rem',
            background: 'rgba(255,0,110,0.1)',
            border: '2px solid var(--neon-pink)',
            borderRadius: 'var(--radius)',
          }}>
            <div style={{ fontFamily: 'var(--font-heading)', fontSize: '1.5rem', color: 'var(--neon-pink)' }}>
              EATEN
            </div>
            <div style={{ color: 'var(--text-dim)', fontSize: '0.85rem', marginTop: '0.5rem' }}>
              Watch others escape...
            </div>
          </div>
        )}
        {!myRole && (
          <div style={{ color: 'var(--text-dim)' }}>Waiting for role...</div>
        )}
      </div>
    </div>
  );
}
