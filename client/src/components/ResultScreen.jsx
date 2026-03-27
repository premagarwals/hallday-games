// FILE: /home/garuda/Documents/workspace/hallday/client/src/components/ResultScreen.jsx
import React, { useState, useEffect } from 'react';
import PhotoCapture from './PhotoCapture.jsx';

function ConfettiRain() {
  const pieces = Array.from({ length: 20 });
  const colors = ['#ff006e', '#00d4ff', '#ffbe0b', '#06d6a0', '#bf5af2'];
  return (
    <div className="confetti-container">
      {pieces.map((_, i) => (
        <div key={i} className="confetti-piece" style={{
          left: `${Math.random() * 100}%`,
          top: `-${Math.random() * 10}px`,
          background: colors[i % colors.length],
          animationDuration: `${1.5 + Math.random() * 2}s`,
          animationDelay: `${Math.random() * 1.5}s`,
          borderRadius: Math.random() > 0.5 ? '50%' : '0',
          width: `${6 + Math.random() * 10}px`,
          height: `${6 + Math.random() * 10}px`,
        }} />
      ))}
    </div>
  );
}

export default function ResultScreen({ result, roomState, socket }) {
  const [photoMode, setPhotoMode] = useState(false);
  const [selectedPlayer, setSelectedPlayer] = useState('');
  const [photoSaved, setPhotoSaved] = useState(null);

  useEffect(() => {
    function handlePhotoModeActive({ photographerId }) {
      const myId = roomState?.myId;
      if (myId === photographerId) setPhotoMode(true);
    }

    function handlePhotoSaved({ photoUrl }) {
      setPhotoSaved(photoUrl);
      setPhotoMode(false);
    }

    socket.on('photo_mode_active', handlePhotoModeActive);
    socket.on('photo_saved', handlePhotoSaved);

    return () => {
      socket.off('photo_mode_active', handlePhotoModeActive);
      socket.off('photo_saved', handlePhotoSaved);
    };
  }, [socket, roomState?.myId]);

  // All players (no host to filter out)
  const players = roomState?.players || [];
  const scores = result?.scores || {};

  const sortedPlayers = [...players].sort((a, b) => (scores[b.id] || 0) - (scores[a.id] || 0));

  function handlePhotoRequest() {
    if (!selectedPlayer) return;
    socket.emit('request_photo_mode', { selectedPlayerId: selectedPlayer });
  }

  function handlePlayAgain() {
    socket.emit('play_again');
  }

  if (photoMode) {
    return <PhotoCapture roomState={roomState} result={result} onCancel={() => setPhotoMode(false)} socket={socket} />;
  }

  return (
    <div className="page">
      {result?.won && <ConfettiRain />}

      <div className="page-content animate-slide-up" style={{ paddingTop: '2rem', paddingBottom: '3rem' }}>

        {/* Win/Lose header */}
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <h1 style={{
            fontFamily: 'var(--font-heading)',
            fontSize: 'clamp(2.5rem, 10vw, 4rem)',
            color: result?.won ? 'var(--neon-green)' : 'var(--neon-pink)',
            textShadow: result?.won
              ? '0 0 30px rgba(6,214,160,0.6)'
              : '0 0 30px rgba(255,0,110,0.6)',
            lineHeight: 1,
            marginBottom: '0.5rem',
          }}>
            {result?.won ? 'WINNERS' : 'BOOM'}
          </h1>
          {result?.message && (
            <p style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>{result.message}</p>
          )}
          {result?.sarcasticLine && (
            <p style={{ color: 'var(--text-dim)', fontSize: '0.9rem', fontStyle: 'italic' }}>
              "{result.sarcasticLine}"
            </p>
          )}
        </div>

        {/* Scoreboard */}
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <h2 style={{
            fontFamily: 'var(--font-heading)',
            fontSize: '1.5rem',
            color: 'var(--neon-yellow)',
            marginBottom: '1rem',
          }}>
            SCORES
          </h2>
          {sortedPlayers.length === 0 ? (
            <p style={{ color: 'var(--text-dim)', fontSize: '0.9rem' }}>No scores yet.</p>
          ) : (
            sortedPlayers.map((p, i) => (
              <div key={p.id} className="score-row">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <span style={{
                    fontFamily: 'var(--font-heading)',
                    fontSize: '1.2rem',
                    color: i === 0 ? 'var(--neon-yellow)' : 'var(--text-dim)',
                    minWidth: '1.5rem',
                  }}>
                    {i + 1}.
                  </span>
                  <span style={{ fontWeight: i === 0 ? 700 : 400 }}>{p.nickname}</span>
                  {p.id === roomState?.myId && (
                    <span style={{ color: 'var(--text-dim)', fontSize: '0.75rem' }}>(you)</span>
                  )}
                </div>
                <span style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: '1.3rem',
                  color: i === 0 ? 'var(--neon-yellow)' : 'var(--text)',
                }}>
                  {scores[p.id] ?? 0} pts
                </span>
              </div>
            ))
          )}
        </div>

        {/* Photo section — any player can pick photographer */}
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <h3 style={{
            fontFamily: 'var(--font-heading)',
            fontSize: '1.3rem',
            color: 'var(--neon-cyan)',
            marginBottom: '1rem',
          }}>
            PARTY PHOTO
          </h3>
          <div className="stack">
            <select
              className="input-field"
              value={selectedPlayer}
              onChange={e => setSelectedPlayer(e.target.value)}
            >
              <option value="">Select photographer...</option>
              {players.map(p => (
                <option key={p.id} value={p.id}>{p.nickname}</option>
              ))}
            </select>
            <button
              className="btn btn-cyan"
              style={{ width: '100%' }}
              onClick={handlePhotoRequest}
              disabled={!selectedPlayer}
            >
              Open Camera on Their Phone
            </button>
          </div>
        </div>

        {/* Photo saved */}
        {photoSaved && (
          <div className="card" style={{ marginBottom: '1.5rem', textAlign: 'center' }}>
            <p style={{ marginBottom: '1rem', color: 'var(--neon-green)' }}>Photo saved!</p>
            <a
              href={photoSaved}
              download="patel-hall-day.jpg"
              className="btn btn-green"
              style={{ display: 'inline-flex', textDecoration: 'none' }}
            >
              Download Photo
            </a>
          </div>
        )}

        {/* Play Again — any player can click */}
        <div className="stack">
          <button className="btn btn-primary btn-large" onClick={handlePlayAgain}>
            Play Again
          </button>
        </div>
      </div>
    </div>
  );
}
