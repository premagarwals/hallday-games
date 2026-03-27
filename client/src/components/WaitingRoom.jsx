// FILE: /home/garuda/Documents/workspace/hallday/client/src/components/WaitingRoom.jsx
import React from 'react';

const GAME_NAMES = {
  bomb_defuse:     'Bomb Defuse',
  one_car:         'One Car Many Drivers',
  snake:           '1 vs Many Snake',
  direction_chaos: 'Direction Chaos',
};

export default function WaitingRoom({ roomState, socket, gameType }) {
  const players = roomState?.players || [];
  const myId = roomState?.myId;
  const myPlayer = players.find(p => p.id === myId);
  const activePlayers = players.filter(p => !p.spectating);
  const readyCount = activePlayers.filter(p => p.ready).length;
  const totalCount = activePlayers.length;
  const gameName = GAME_NAMES[gameType] || 'Game';

  function toggleReady() {
    if (!myPlayer) return;
    socket.emit('set_ready', { ready: !myPlayer.ready });
  }

  return (
    <div className="page">
      <div className="page-content animate-slide-up" style={{ paddingTop: '2rem', paddingBottom: '3rem' }}>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h1 style={{
            fontFamily: 'var(--font-heading)',
            fontSize: 'clamp(2rem, 8vw, 3rem)',
            color: 'var(--neon-cyan)',
            textShadow: '0 0 20px rgba(0,212,255,0.4)',
            lineHeight: 1,
            marginBottom: '0.25rem',
          }}>
            {gameName}
          </h1>
          <h2 style={{
            fontFamily: 'var(--font-heading)',
            fontSize: '1.5rem',
            color: 'var(--text-dim)',
            letterSpacing: '0.1em',
          }}>
            WAITING ROOM
          </h2>
        </div>

        {/* Ready count */}
        <div className="card" style={{ marginBottom: '1rem', textAlign: 'center', borderColor: 'rgba(0,212,255,0.2)' }}>
          <div style={{
            fontFamily: 'var(--font-heading)',
            fontSize: '2.5rem',
            color: readyCount === totalCount && totalCount > 0 ? 'var(--neon-green)' : 'var(--neon-yellow)',
            lineHeight: 1,
          }}>
            {readyCount} / {totalCount}
          </div>
          <div style={{ color: 'var(--text-dim)', fontSize: '0.85rem', marginTop: '0.25rem' }}>
            players ready
          </div>
        </div>

        {/* Player list */}
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <h3 style={{
            fontFamily: 'var(--font-heading)',
            fontSize: '1.1rem',
            color: 'var(--neon-yellow)',
            marginBottom: '0.75rem',
            letterSpacing: '0.05em',
          }}>
            PLAYERS
          </h3>
          {players.length === 0 ? (
            <p style={{ color: 'var(--text-dim)', fontSize: '0.9rem' }}>No players yet...</p>
          ) : (
            <div className="stack" style={{ gap: '0.5rem' }}>
              {players.map(p => (
                <div key={p.id} style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.6rem 0.75rem',
                  borderRadius: 'var(--radius)',
                  background: p.id === myId ? 'rgba(0,212,255,0.08)' : 'rgba(255,255,255,0.03)',
                  border: p.id === myId ? '1px solid rgba(0,212,255,0.3)' : '1px solid rgba(255,255,255,0.06)',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    {/* Ready dot */}
                    <div style={{
                      width: '10px',
                      height: '10px',
                      borderRadius: '50%',
                      background: p.ready ? 'var(--neon-green)' : 'rgba(255,255,255,0.2)',
                      boxShadow: p.ready ? '0 0 8px rgba(6,214,160,0.6)' : 'none',
                      flexShrink: 0,
                    }} />
                    <span style={{
                      fontWeight: p.id === myId ? 700 : 400,
                      color: p.id === myId ? 'var(--neon-cyan)' : 'var(--text)',
                    }}>
                      {p.nickname}
                      {p.id === myId && (
                        <span style={{ color: 'var(--text-dim)', fontSize: '0.75rem', marginLeft: '0.4rem' }}>(you)</span>
                      )}
                    </span>
                  </div>
                  <span style={{
                    fontSize: '0.8rem',
                    color: p.ready ? 'var(--neon-green)' : 'var(--text-dim)',
                    fontWeight: p.ready ? 600 : 400,
                  }}>
                    {p.spectating ? 'Spectating' : p.ready ? 'Ready' : 'Not Ready'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Ready toggle button — only for active (non-spectating) players */}
        {myPlayer && !myPlayer.spectating && (
          <button
            className={myPlayer.ready ? 'btn btn-secondary btn-large' : 'btn btn-green btn-large'}
            onClick={toggleReady}
            style={{
              width: '100%',
              fontSize: '1.3rem',
              fontFamily: 'var(--font-heading)',
              letterSpacing: '0.05em',
              marginBottom: '1rem',
            }}
          >
            {myPlayer.ready ? 'Not Ready' : 'Ready'}
          </button>
        )}

        {/* Info message */}
        <p style={{
          textAlign: 'center',
          color: 'var(--text-dim)',
          fontSize: '0.85rem',
          lineHeight: 1.5,
        }}>
          {totalCount < 2
            ? 'Waiting for more players to join...'
            : readyCount === totalCount
            ? 'All ready — starting now!'
            : 'Game starts when everyone is ready'}
        </p>
      </div>
    </div>
  );
}
