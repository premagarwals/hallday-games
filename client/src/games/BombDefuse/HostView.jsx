import React, { useEffect, useState } from 'react';
import { useGame } from '../../App.jsx';

function BombAnimation({ timeLeft }) {
  const danger = timeLeft <= 10;
  const critical = timeLeft <= 5;
  return (
    <div style={{
      textAlign: 'center',
      padding: '2rem',
      animation: critical ? 'pulse-glow 0.5s ease-in-out infinite' : danger ? 'pulse-glow 1s ease-in-out infinite' : 'none',
    }}>
      <div style={{
        fontSize: 'clamp(6rem, 15vw, 12rem)',
        lineHeight: 1,
        filter: critical ? 'drop-shadow(0 0 30px red)' : danger ? 'drop-shadow(0 0 15px orange)' : 'none',
      }}>
        💣
      </div>
      <div style={{
        fontFamily: 'var(--font-heading)',
        fontSize: 'clamp(3rem, 8vw, 6rem)',
        color: critical ? '#ff0000' : danger ? 'var(--neon-yellow)' : 'var(--neon-cyan)',
        animation: critical ? 'countdown-flash 0.5s infinite' : 'none',
      }}>
        {timeLeft}s
      </div>
    </div>
  );
}

export default function HostView({ roomState, gameState }) {
  const { socket } = useGame();
  const [fakeHint, setFakeHint] = useState(null);

  useEffect(() => {
    socket.on('fake_hint', ({ targetId, hint }) => {
      const player = roomState?.players?.find(p => p.id === targetId);
      if (player) {
        setFakeHint(`[${player.nickname}] ${hint}`);
        setTimeout(() => setFakeHint(null), 4000);
      }
    });
    return () => socket.off('fake_hint');
  }, [socket, roomState]);

  const players = roomState?.players?.filter(p => !p.isHost) || [];
  const playerStates = gameState?.players || {};
  const timeLeft = gameState?.timeLeft ?? 60;
  const totalTime = 60;
  const timerPct = (timeLeft / totalTime) * 100;
  const timerColor = timeLeft <= 5 ? '#ff0000' : timeLeft <= 15 ? 'var(--neon-yellow)' : 'var(--neon-green)';

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--bg)',
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '2rem',
      padding: '2rem',
      position: 'relative',
    }}>
      {/* Ambient glows */}
      <div style={{ position: 'fixed', top: '-10%', left: '-10%', width: '55%', height: '55%', background: 'radial-gradient(circle, rgba(255,0,110,0.06) 0%, transparent 65%)', pointerEvents: 'none', zIndex: 0 }} />
      <div style={{ position: 'fixed', bottom: '-10%', right: '-5%', width: '45%', height: '45%', background: 'radial-gradient(circle, rgba(0,212,255,0.05) 0%, transparent 65%)', pointerEvents: 'none', zIndex: 0 }} />
      <div style={{ position: 'fixed', top: '40%', right: '10%', width: '30%', height: '30%', background: 'radial-gradient(circle, rgba(191,90,242,0.04) 0%, transparent 65%)', pointerEvents: 'none', zIndex: 0 }} />

      {/* Left: Bomb + Timer */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', position: 'relative', zIndex: 1 }}>
        {/* PHD Brand */}
        <div style={{
          display: 'inline-flex', alignItems: 'center', padding: '0.2rem 0.85rem',
          border: '1px solid rgba(255,190,11,0.35)', borderRadius: '999px',
          color: 'var(--neon-yellow)', fontSize: '0.65rem', letterSpacing: '0.18em',
          background: 'rgba(255,190,11,0.06)', fontFamily: 'var(--font-heading)',
          marginBottom: '0.75rem',
        }}>
          PATEL HALL DAY 2026 · B113
        </div>
        <h1 style={{
          fontFamily: 'var(--font-heading)',
          fontSize: '2.5rem',
          color: 'var(--neon-pink)',
          textShadow: '0 0 30px rgba(255,0,110,0.5)',
          marginBottom: '1rem',
          textAlign: 'center',
        }}>
          💣 BOMB DEFUSE
        </h1>

        <BombAnimation timeLeft={timeLeft} />

        <div style={{ width: '100%', maxWidth: '400px', marginTop: '1rem' }}>
          <div className="timer-bar">
            <div className="timer-fill" style={{ width: `${timerPct}%`, background: timerColor }} />
          </div>
        </div>

        {fakeHint && (
          <div className="animate-slide-up" style={{
            marginTop: '1.5rem',
            background: 'rgba(255,190,11,0.15)',
            border: '1px solid var(--neon-yellow)',
            borderRadius: 'var(--radius)',
            padding: '0.75rem 1rem',
            color: 'var(--neon-yellow)',
            fontSize: '0.9rem',
          }}>
            🤫 {fakeHint}
          </div>
        )}
      </div>

      {/* Right: Player progress */}
      <div style={{ position: 'relative', zIndex: 1 }}>
        <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.8rem', color: 'var(--neon-cyan)', marginBottom: '1.5rem' }}>
          WIRE STATUS
        </h2>
        <div className="stack">
          {players.map((p) => {
            const ps = playerStates[p.id];
            const solved = ps?.solved;
            const failed = ps?.failed;
            return (
              <div key={p.id} style={{
                padding: '1rem 1.25rem',
                background: solved ? 'rgba(6,214,160,0.15)' : failed ? 'rgba(255,0,110,0.15)' : 'var(--card)',
                border: `2px solid ${solved ? 'var(--neon-green)' : failed ? 'var(--neon-pink)' : 'rgba(255,255,255,0.08)'}`,
                borderRadius: 'var(--radius)',
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
                transition: 'all 0.3s',
              }}>
                <div style={{ fontSize: '1.5rem' }}>
                  {solved ? '✅' : failed ? '💥' : '⏳'}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>{p.nickname}</div>
                  <div style={{ color: 'var(--text-dim)', fontSize: '0.85rem' }}>
                    {ps?.role || 'Wire'}
                  </div>
                </div>
                <div style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: '1.2rem',
                  color: solved ? 'var(--neon-green)' : failed ? 'var(--neon-pink)' : 'var(--text-dim)',
                }}>
                  {solved ? 'DEFUSED' : failed ? 'BOOM!' : 'WORKING...'}
                </div>
              </div>
            );
          })}
        </div>

        <div style={{ marginTop: '2rem', color: 'var(--text-dim)', fontSize: '0.85rem', textAlign: 'center' }}>
          All players must defuse their wire before time runs out!
        </div>
      </div>
    </div>
  );
}
