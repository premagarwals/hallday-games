// FILE: /home/garuda/Documents/workspace/hallday/client/src/components/NicknameScreen.jsx
import React, { useState } from 'react';

const GAME_NAMES = {
  bomb_defuse:     'Bomb Defuse',
  one_car:         'One Car Many Drivers',
  snake:           '1 vs Many Snake',
  direction_chaos: 'Direction Chaos',
};

const GAME_DESCRIPTIONS = {
  bomb_defuse:     'Defuse the bomb before time runs out. Communicate with your team to cut the right wire.',
  one_car:         'One car, multiple drivers — each controlling a different direction. Stay on the road.',
  snake:           'One player drives the snake. Others try to help guide it to food without hitting walls.',
  direction_chaos: 'Navigate through the maze but your controls are scrambled. Good luck figuring it out.',
};

export default function NicknameScreen({ socket, onJoined, gameType }) {
  const [nickname, setNickname] = useState('');
  const [error, setError] = useState('');

  const gameName = GAME_NAMES[gameType] || 'Hallday Game';
  const gameDesc = GAME_DESCRIPTIONS[gameType] || '';

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = nickname.trim();
    if (!trimmed) {
      setError('Enter a nickname to join.');
      return;
    }
    if (trimmed.length > 20) {
      setError('Nickname must be 20 characters or less.');
      return;
    }
    socket.emit('join_room', { nickname: trimmed });
    onJoined();
  }

  return (
    <div className="page center-screen">
      <div className="card animate-slide-up" style={{ width: '100%', maxWidth: '420px' }}>
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <h1 style={{
            fontFamily: 'var(--font-heading)',
            fontSize: 'clamp(2rem, 8vw, 3rem)',
            color: 'var(--neon-cyan)',
            textShadow: '0 0 20px rgba(0,212,255,0.5)',
            lineHeight: 1,
            marginBottom: '0.5rem',
          }}>
            {gameName}
          </h1>
          <p style={{ color: 'var(--text-dim)', fontSize: '0.9rem', lineHeight: 1.5 }}>
            {gameDesc}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="stack">
          <div>
            <label style={{ display: 'block', color: 'var(--text-dim)', fontSize: '0.85rem', marginBottom: '0.5rem', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
              Your Nickname
            </label>
            <input
              className="input-field"
              type="text"
              placeholder="Enter your name..."
              value={nickname}
              onChange={e => { setNickname(e.target.value); setError(''); }}
              maxLength={20}
              autoFocus
              autoComplete="off"
            />
            {error && (
              <p style={{ color: 'var(--neon-pink)', fontSize: '0.85rem', marginTop: '0.4rem' }}>{error}</p>
            )}
          </div>

          <button
            className="btn btn-primary btn-large"
            type="submit"
            disabled={!nickname.trim()}
          >
            Join Game
          </button>
        </form>

        <p style={{ textAlign: 'center', color: 'var(--text-dim)', fontSize: '0.8rem', marginTop: '1rem' }}>
          You will be placed in the waiting room.
        </p>
      </div>
    </div>
  );
}
