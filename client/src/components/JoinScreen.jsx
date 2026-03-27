import React, { useState } from 'react';
import { useGame } from '../App.jsx';

export default function JoinScreen() {
  const { socket, setJoined } = useGame();
  const [nickname, setNickname] = useState('');
  const [joining, setJoining] = useState(false);

  // Read game type from server for the title
  const [gameInfo, setGameInfo] = useState(null);
  React.useEffect(() => {
    fetch('/api/qr')
      .then(r => r.json())
      .then(d => setGameInfo(d))
      .catch(() => {});
  }, []);

  const gameTitles = {
    bomb_defuse: '💣 Bomb Defuse',
    one_car: '🚗 One Car Many Drivers',
    snake: '🐍 1 vs Many Snake',
    direction_chaos: '🧭 Direction Chaos',
  };
  const gameTitle = gameTitles[gameInfo?.gameType] || '🎮 Hallday';
  const gameColor = {
    bomb_defuse: 'var(--neon-pink)',
    one_car: 'var(--neon-yellow)',
    snake: 'var(--neon-green)',
    direction_chaos: 'var(--neon-purple)',
  }[gameInfo?.gameType] || 'var(--neon-cyan)';

  function handleJoin(e) {
    e.preventDefault();
    const name = nickname.trim();
    if (!name) return;
    setJoining(true);
    socket.emit('join_room', { nickname: name, isHost: false });
    setJoined(true);
  }

  return (
    <div className="page">
      <div className="page-content center-screen">
        <div className="card animate-slide-up" style={{ width: '100%', maxWidth: '400px' }}>
          <div style={{
            fontFamily: 'var(--font-heading)',
            fontSize: '1.2rem',
            color: gameColor,
            textAlign: 'center',
            marginBottom: '0.25rem',
          }}>
            {gameTitle}
          </div>
          <h1 style={{
            fontFamily: 'var(--font-heading)',
            fontSize: '2.5rem',
            textAlign: 'center',
            color: 'var(--neon-cyan)',
            textShadow: '0 0 20px rgba(0,212,255,0.5)',
            marginBottom: '0.25rem',
          }}>
            JOIN GAME
          </h1>
          <p style={{ textAlign: 'center', color: 'var(--text-dim)', marginBottom: '2rem', fontSize: '0.85rem' }}>
            Patel Hall Day · B113
          </p>

          <form onSubmit={handleJoin} className="stack">
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-dim)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                Your Nickname
              </label>
              <input
                className="input-field"
                type="text"
                placeholder="Enter nickname..."
                value={nickname}
                onChange={e => setNickname(e.target.value)}
                maxLength={20}
                autoFocus
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-large"
              disabled={!nickname.trim() || joining}
            >
              {joining ? 'Joining...' : 'Join the Party 🎉'}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
            <a href="/" style={{ color: 'var(--text-dim)', fontSize: '0.8rem', textDecoration: 'none' }}>
              ← See all games
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
