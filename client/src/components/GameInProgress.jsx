// FILE: /home/garuda/Documents/workspace/hallday/client/src/components/GameInProgress.jsx
import React from 'react';
import { Link } from 'react-router-dom';

const GAME_NAMES = {
  bomb_defuse:     'Bomb Defuse',
  one_car:         'One Car Many Drivers',
  snake:           '1 vs Many Snake',
  direction_chaos: 'Direction Chaos',
};

export default function GameInProgress({ roomState, gameType }) {
  const gameName = GAME_NAMES[gameType] || 'Game';

  return (
    <div className="page center-screen">
      <div className="card animate-slide-up" style={{ width: '100%', maxWidth: '420px', textAlign: 'center' }}>

        <h1 style={{
          fontFamily: 'var(--font-heading)',
          fontSize: 'clamp(1.8rem, 7vw, 2.5rem)',
          color: 'var(--neon-yellow)',
          textShadow: '0 0 20px rgba(255,190,11,0.4)',
          lineHeight: 1,
          marginBottom: '0.5rem',
        }}>
          {gameName}
        </h1>

        <h2 style={{
          fontFamily: 'var(--font-heading)',
          fontSize: '1.8rem',
          color: 'var(--neon-pink)',
          marginBottom: '1rem',
          letterSpacing: '0.05em',
        }}>
          GAME IN PROGRESS
        </h2>

        <p style={{ color: 'var(--text-dim)', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: '1.5rem' }}>
          A round is currently running. Please wait for the current round to finish before you can play.
        </p>

        {/* Animated waiting indicator */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginBottom: '2rem' }}>
          {[0, 1, 2].map(i => (
            <div key={i} style={{
              width: '10px',
              height: '10px',
              borderRadius: '50%',
              background: 'var(--neon-cyan)',
              animation: 'pulse-glow 1.4s ease-in-out infinite',
              animationDelay: `${i * 0.2}s`,
              boxShadow: '0 0 8px rgba(0,212,255,0.6)',
            }} />
          ))}
        </div>

        <p style={{ color: 'var(--text-dim)', fontSize: '0.8rem', lineHeight: 1.5, marginBottom: '1.5rem' }}>
          You will be automatically placed in the next round when it starts.
        </p>

        <Link
          to="/"
          style={{
            color: 'var(--neon-cyan)',
            fontSize: '0.85rem',
            textDecoration: 'none',
            borderBottom: '1px solid rgba(0,212,255,0.3)',
            paddingBottom: '2px',
          }}
        >
          View other games
        </Link>
      </div>
    </div>
  );
}
