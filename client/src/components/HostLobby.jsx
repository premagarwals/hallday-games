import React from 'react';
import { useGame } from '../App.jsx';
import QRDisplay from './QRDisplay.jsx';

export default function HostLobby({ roomState }) {
  const { socket } = useGame();
  const players = roomState?.players || [];
  const nonHosts = players.filter(p => !p.isHost);

  const gameLabels = {
    bomb_defuse: '💣 Bomb Defuse',
    one_car: '🚗 One Car Many Drivers',
    snake: '🐍 1 vs Many Snake',
    direction_chaos: '🧭 Direction Chaos',
  };

  function startGame() {
    if (nonHosts.length === 0) return;
    socket.emit('start_game', {});
  }

  return (
    <div className="page" style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '2rem',
        padding: '2rem',
        minHeight: '100vh',
        alignItems: 'start',
      }}>
        {/* Left: QR + instructions */}
        <div className="stack">
          <div>
            <h1 style={{
              fontFamily: 'var(--font-heading)',
              fontSize: '3.5rem',
              color: 'var(--neon-pink)',
              textShadow: '0 0 30px rgba(255,0,110,0.6)',
              lineHeight: 0.9,
            }}>
              PATEL<br />HALL DAY
            </h1>
            <div style={{
              fontFamily: 'var(--font-heading)',
              fontSize: '2rem',
              color: 'var(--neon-cyan)',
              marginTop: '0.25rem',
            }}>
              {gameLabels[roomState?.gameType] || 'Loading...'}
            </div>
          </div>

          <QRDisplay size={260} />

          <div className="card">
            <div style={{ color: 'var(--text-dim)', fontSize: '0.85rem', marginBottom: '0.5rem' }}>
              SCAN TO JOIN
            </div>
            <div style={{ fontSize: '0.9rem' }}>
              Open on your phone and enter a nickname to join!
            </div>
          </div>
        </div>

        {/* Right: Player list + start */}
        <div className="stack">
          <div className="card">
            <h2 style={{
              fontFamily: 'var(--font-heading)',
              fontSize: '1.8rem',
              color: 'var(--neon-yellow)',
              marginBottom: '1rem',
            }}>
              PLAYERS ({nonHosts.length})
            </h2>

            {nonHosts.length === 0 ? (
              <div style={{ color: 'var(--text-dim)', padding: '2rem', textAlign: 'center' }}>
                Waiting for players to join...
              </div>
            ) : (
              <div className="stack" style={{ gap: '0.5rem' }}>
                {nonHosts.map((p, i) => (
                  <div key={p.id} className="animate-slide-up" style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1rem',
                    padding: '0.75rem 1rem',
                    background: 'var(--surface)',
                    borderRadius: 'var(--radius)',
                    animationDelay: `${i * 0.05}s`,
                  }}>
                    <div style={{
                      width: '40px', height: '40px',
                      borderRadius: '50%',
                      background: `hsl(${hashStr(p.nickname) % 360}, 70%, 50%)`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontWeight: 700,
                      fontSize: '1.1rem',
                    }}>
                      {p.nickname[0].toUpperCase()}
                    </div>
                    <span style={{ fontSize: '1.2rem', fontWeight: 600 }}>{p.nickname}</span>
                    <span style={{ marginLeft: 'auto', color: 'var(--neon-green)', fontSize: '0.85rem' }}>
                      Ready ✓
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            className="btn btn-primary btn-large"
            onClick={startGame}
            disabled={nonHosts.length === 0}
            style={{
              fontSize: '1.5rem',
              opacity: nonHosts.length === 0 ? 0.4 : 1,
            }}
          >
            {nonHosts.length === 0 ? 'Waiting for players...' : `START GAME (${nonHosts.length} player${nonHosts.length !== 1 ? 's' : ''})`}
          </button>

          <div style={{ color: 'var(--text-dim)', fontSize: '0.85rem', textAlign: 'center' }}>
            Patel Hall Day — B113 · #patelhallday
          </div>
        </div>
      </div>
    </div>
  );
}

function hashStr(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash);
}
