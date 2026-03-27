// FILE: /home/garuda/Documents/workspace/hallday/client/src/games/BombDefuse/PlayerView.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { useGame } from '../../App.jsx';

function MathPuzzle({ puzzle, onSubmit, disabled }) {
  const [answer, setAnswer] = useState('');
  function submit(e) {
    e.preventDefault();
    if (answer.trim()) onSubmit(answer.trim());
  }
  return (
    <form onSubmit={submit} className="stack">
      <div style={{
        fontFamily: 'var(--font-heading)',
        fontSize: 'clamp(2rem, 8vw, 3rem)',
        textAlign: 'center',
        color: 'var(--neon-cyan)',
        lineHeight: 1.2,
      }}>
        {puzzle.question}
      </div>
      <input
        className="input-field"
        type="number"
        placeholder="Answer..."
        value={answer}
        onChange={e => setAnswer(e.target.value)}
        autoFocus
        disabled={disabled}
        style={{ fontSize: '1.5rem', textAlign: 'center' }}
      />
      <button className="btn btn-primary btn-large" type="submit" disabled={disabled || !answer.trim()}>
        SUBMIT
      </button>
    </form>
  );
}

function PatternPuzzle({ puzzle, onSubmit, disabled }) {
  const [selected, setSelected] = useState([]);
  const colorMap = { red: '#ff006e', blue: '#00d4ff', green: '#06d6a0', yellow: '#ffbe0b' };

  function tap(color) {
    const next = [...selected, color];
    setSelected(next);
    if (next.length === puzzle.sequence.length) onSubmit(next.join(','));
  }

  return (
    <div className="stack">
      <div style={{ color: 'var(--text-dim)', textAlign: 'center', fontSize: '0.85rem' }}>
        Tap in this exact order ({selected.length}/{puzzle.sequence.length}):
      </div>
      <div style={{ display: 'flex', gap: '0.4rem', justifyContent: 'center', flexWrap: 'wrap' }}>
        {puzzle.sequence.map((c, i) => (
          <div key={i} style={{
            width: 28, height: 28, borderRadius: '50%',
            background: colorMap[c],
            opacity: i < selected.length ? 0.25 : 1,
            border: `2px solid ${i < selected.length ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.6)'}`,
          }} />
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
        {['red', 'blue', 'green', 'yellow'].map(c => (
          <button key={c} onClick={() => tap(c)}
            disabled={disabled || selected.length >= puzzle.sequence.length}
            style={{
              minHeight: 70, borderRadius: '10px', fontSize: '1rem', fontWeight: 700,
              background: colorMap[c], color: '#000',
              border: 'none', cursor: 'pointer', opacity: disabled ? 0.5 : 1,
            }}>
            {c.toUpperCase()}
          </button>
        ))}
      </div>
      {selected.length > 0 && (
        <button className="btn btn-secondary" onClick={() => setSelected([])}>Reset</button>
      )}
    </div>
  );
}

function ColorPuzzle({ puzzle, onSubmit, disabled }) {
  const colorMap = { red: '#ff006e', blue: '#00d4ff', green: '#06d6a0', yellow: '#ffbe0b' };
  // displayColor may differ from target (harder stages)
  const displayColor = colorMap[puzzle.displayColor || puzzle.target];
  return (
    <div className="stack">
      <div style={{ textAlign: 'center', fontSize: '1.1rem', marginBottom: '0.5rem' }}>
        Tap the button for:{' '}
        <span style={{ fontWeight: 900, fontSize: '1.4rem', color: displayColor, textTransform: 'uppercase' }}>
          {puzzle.target}
        </span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
        {['red', 'blue', 'green', 'yellow'].map(c => (
          <button key={c} onClick={() => onSubmit(c)} disabled={disabled}
            style={{
              minHeight: 90, borderRadius: '10px', fontSize: '1.2rem', fontWeight: 700,
              background: colorMap[c], color: '#000',
              border: 'none', cursor: disabled ? 'not-allowed' : 'pointer', opacity: disabled ? 0.5 : 1,
            }}>
            {c.toUpperCase()}
          </button>
        ))}
      </div>
    </div>
  );
}

function MemoryPuzzle({ puzzle, onSubmit, disabled }) {
  const [phase, setPhase] = useState('showing');
  const [selected, setSelected] = useState([]);
  const [flashIdx, setFlashIdx] = useState(0);
  const colorMap = { red: '#ff006e', blue: '#00d4ff', green: '#06d6a0', yellow: '#ffbe0b' };

  useEffect(() => {
    if (phase !== 'showing') return;
    let i = 0;
    const iv = setInterval(() => {
      setFlashIdx(i);
      i++;
      if (i >= puzzle.items.length) {
        clearInterval(iv);
        setTimeout(() => { setPhase('tapping'); setFlashIdx(-1); }, 500);
      }
    }, 550);
    return () => clearInterval(iv);
  }, [phase, puzzle.items]);

  function tap(color) {
    const next = [...selected, color];
    setSelected(next);
    if (next.length === puzzle.items.length) onSubmit(next.join(','));
  }

  return (
    <div className="stack">
      {phase === 'showing' ? (
        <>
          <div style={{ textAlign: 'center', color: 'var(--neon-yellow)', fontSize: '0.9rem' }}>
            MEMORIZE! ({puzzle.items.length} items)
          </div>
          <div style={{ display: 'flex', gap: '0.4rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            {puzzle.items.map((c, i) => (
              <div key={i} style={{
                width: 44, height: 44, borderRadius: '8px',
                background: colorMap[c],
                transform: flashIdx === i ? 'scale(1.25)' : 'scale(1)',
                boxShadow: flashIdx === i ? `0 0 20px ${colorMap[c]}` : 'none',
                transition: 'transform 0.12s, box-shadow 0.12s',
              }} />
            ))}
          </div>
        </>
      ) : (
        <>
          <div style={{ textAlign: 'center', color: 'var(--neon-cyan)', fontSize: '0.9rem' }}>
            Repeat the sequence! ({selected.length}/{puzzle.items.length})
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
            {['red', 'blue', 'green', 'yellow'].map(c => (
              <button key={c} onClick={() => tap(c)}
                disabled={disabled || selected.length >= puzzle.items.length}
                style={{
                  minHeight: 70, borderRadius: '10px', fontSize: '1rem', fontWeight: 700,
                  background: colorMap[c], color: '#000',
                  border: 'none', cursor: 'pointer', opacity: disabled ? 0.5 : 1,
                }}>
                {c.toUpperCase()}
              </button>
            ))}
          </div>
          {selected.length > 0 && (
            <button className="btn btn-secondary" onClick={() => setSelected([])}>Reset</button>
          )}
        </>
      )}
    </div>
  );
}

export default function PlayerView({ roomState, gameState, myRole, myPuzzle: initialPuzzle }) {
  const { socket } = useGame();
  const [submitted, setSubmitted] = useState(false);
  const [shake, setShake] = useState(false);
  const [stageClear, setStageClear] = useState(null); // { completedStage, newStage }
  const [currentPuzzle, setCurrentPuzzle] = useState(initialPuzzle);

  const stage = gameState?.stage ?? 1;
  const totalStages = gameState?.totalStages ?? 5;
  const stageTimeLeft = gameState?.stageTimeLeft ?? 15;
  const danger = stageTimeLeft <= 5;
  const timerPct = (stageTimeLeft / 15) * 100;
  const timerColor = stageTimeLeft <= 3 ? '#ff0000' : stageTimeLeft <= 5 ? 'var(--neon-pink)' : stageTimeLeft <= 8 ? 'var(--neon-yellow)' : 'var(--neon-green)';

  // Keep currentPuzzle in sync with prop changes (initial role_assigned)
  useEffect(() => {
    if (initialPuzzle && !currentPuzzle) setCurrentPuzzle(initialPuzzle);
  }, [initialPuzzle]);

  useEffect(() => {
    function onStageClear({ completedStage, newStage, puzzles }) {
      setSubmitted(false);
      setStageClear({ completedStage, newStage });
      const myId = socket.id;
      if (puzzles[myId]) setCurrentPuzzle(puzzles[myId]);
      setTimeout(() => setStageClear(null), 1500);
    }

    function onSoundTrigger(data) {
      const soundType = typeof data === 'string' ? data : data?.soundType;
      const targetId = typeof data === 'object' ? data?.targetId : null;
      const myId = socket.id;
      if (soundType === 'explosion' && (!targetId || targetId === myId)) {
        setShake(true);
        if (navigator.vibrate) navigator.vibrate([300, 100, 300]);
        setTimeout(() => setShake(false), 600);
      }
    }

    socket.on('stage_clear', onStageClear);
    socket.on('sound_trigger', onSoundTrigger);
    return () => {
      socket.off('stage_clear', onStageClear);
      socket.off('sound_trigger', onSoundTrigger);
    };
  }, [socket]);

  const handleSubmit = useCallback((answer) => {
    if (submitted) return;
    setSubmitted(true);
    socket.emit('input_event', { type: 'answer', answer });
  }, [submitted, socket]);

  // Stage clear overlay
  if (stageClear) {
    return (
      <div className="page" style={{ background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
        <div style={{
          fontFamily: 'var(--font-heading)',
          fontSize: 'clamp(3rem, 12vw, 6rem)',
          color: 'var(--neon-green)',
          textShadow: '0 0 60px rgba(6,214,160,0.8)',
          textAlign: 'center',
          animation: 'pulse-glow 0.5s ease-in-out infinite',
        }}>
          STAGE {stageClear.completedStage}<br />CLEAR!
        </div>
        <div style={{
          fontFamily: 'var(--font-heading)',
          fontSize: '1.5rem',
          color: 'var(--neon-yellow)',
          marginTop: '1rem',
        }}>
          Stage {stageClear.newStage} incoming...
        </div>
      </div>
    );
  }

  return (
    <div
      className={`page ${shake ? 'animate-shake' : ''}`}
      style={{ background: danger ? 'rgba(255,0,0,0.06)' : 'var(--bg)' }}
    >
      <div className="page-content" style={{ paddingTop: '1rem' }}>

        {/* Stage indicator */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.4rem', marginBottom: '0.75rem' }}>
          {Array.from({ length: totalStages }).map((_, i) => (
            <div key={i} style={{
              width: 28, height: 8, borderRadius: '999px',
              background: i < stage - 1 ? 'var(--neon-green)'
                : i === stage - 1 ? 'var(--neon-yellow)'
                : 'rgba(255,255,255,0.1)',
              transition: 'background 0.3s',
            }} />
          ))}
        </div>
        <div style={{ textAlign: 'center', color: 'var(--text-dim)', fontSize: '0.75rem', marginBottom: '1rem', letterSpacing: '0.1em' }}>
          STAGE {stage} / {totalStages}
        </div>

        {/* Per-stage timer */}
        <div style={{ marginBottom: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem', fontSize: '0.8rem' }}>
            <span style={{ color: 'var(--text-dim)' }}>Stage timer</span>
            <span style={{
              color: timerColor,
              fontFamily: 'var(--font-heading)',
              fontSize: '1.2rem',
              fontWeight: 700,
              animation: danger ? 'countdown-flash 0.4s infinite' : 'none',
            }}>
              {stageTimeLeft}s
            </span>
          </div>
          <div className="timer-bar">
            <div className="timer-fill" style={{
              width: `${timerPct}%`,
              background: timerColor,
              transition: 'width 1s linear, background 0.3s',
            }} />
          </div>
        </div>

        {/* Puzzle content */}
        {submitted ? (
          <div style={{ textAlign: 'center', padding: '2rem' }}>
            <div style={{ fontFamily: 'var(--font-heading)', fontSize: '2rem', color: 'var(--neon-green)' }}>
              WIRE DEFUSED!
            </div>
            <div style={{ color: 'var(--text-dim)', marginTop: '0.5rem' }}>
              Waiting for others...
            </div>
          </div>
        ) : currentPuzzle ? (
          <div className="card animate-slide-up">
            {currentPuzzle.type === 'math' && <MathPuzzle puzzle={currentPuzzle} onSubmit={handleSubmit} disabled={submitted} />}
            {currentPuzzle.type === 'pattern' && <PatternPuzzle puzzle={currentPuzzle} onSubmit={handleSubmit} disabled={submitted} />}
            {currentPuzzle.type === 'color' && <ColorPuzzle puzzle={currentPuzzle} onSubmit={handleSubmit} disabled={submitted} />}
            {currentPuzzle.type === 'memory' && <MemoryPuzzle puzzle={currentPuzzle} onSubmit={handleSubmit} disabled={submitted} />}
          </div>
        ) : (
          <div style={{ textAlign: 'center', color: 'var(--text-dim)', padding: '2rem' }}>
            Loading puzzle...
          </div>
        )}
      </div>
    </div>
  );
}
