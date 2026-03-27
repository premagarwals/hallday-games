import React from 'react';

export default function PlayerLobby({ roomState }) {
  const players = roomState?.players || [];
  const nonHosts = players.filter(p => !p.isHost);

  const gameLabels = {
    bomb_defuse: '💣 Bomb Defuse',
    one_car: '🚗 One Car Many Drivers',
    snake: '🐍 1 vs Many Snake',
    direction_chaos: '🧭 Direction Chaos',
  };

  return (
    <div className="page">
      <div className="page-content" style={{ paddingTop: '3rem' }}>
        <div className="animate-slide-up">
          <h1 style={{
            fontFamily: 'var(--font-heading)',
            fontSize: '2.5rem',
            color: 'var(--neon-cyan)',
            textAlign: 'center',
            marginBottom: '0.5rem',
          }}>
            LOBBY
          </h1>
          <p style={{ textAlign: 'center', color: 'var(--text-dim)', marginBottom: '0.5rem' }}>
            {gameLabels[roomState?.gameType] || 'Game TBD'}
          </p>
          <p style={{ textAlign: 'center', color: 'var(--text-dim)', fontSize: '0.9rem', marginBottom: '2rem' }}>
            Waiting for host to start...
          </p>

          {/* Pulsing dot to show active */}
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '2rem' }}>
            <div className="animate-pulse-glow" style={{
              width: '60px', height: '60px',
              borderRadius: '50%',
              background: 'var(--neon-pink)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '1.8rem',
            }}>
              🎮
            </div>
          </div>

          <div className="card">
            <div style={{ marginBottom: '1rem', color: 'var(--text-dim)', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              Players ({nonHosts.length})
            </div>
            {nonHosts.length === 0 ? (
              <div style={{ color: 'var(--text-dim)', textAlign: 'center', padding: '1rem' }}>
                No players yet...
              </div>
            ) : (
              <div className="stack" style={{ gap: '0.5rem' }}>
                {nonHosts.map(p => (
                  <div key={p.id} style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    padding: '0.5rem 0',
                  }}>
                    <div style={{
                      width: '32px', height: '32px',
                      borderRadius: '50%',
                      background: `hsl(${hashStr(p.nickname) % 360}, 70%, 50%)`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '0.85rem',
                      fontWeight: 700,
                    }}>
                      {p.nickname[0].toUpperCase()}
                    </div>
                    <span style={{ fontWeight: p.id === roomState?.myId ? 700 : 400 }}>
                      {p.nickname} {p.id === roomState?.myId ? '(you)' : ''}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <p style={{ textAlign: 'center', color: 'var(--text-dim)', fontSize: '0.85rem', marginTop: '2rem' }}>
            Keep this screen open. Game starts automatically!
          </p>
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
