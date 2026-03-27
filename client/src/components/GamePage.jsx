// FILE: /home/garuda/Documents/workspace/hallday/client/src/components/GamePage.jsx
import React, { useState, useEffect, useMemo } from 'react';
import { GameContext } from '../App.jsx';
import { createSocket } from '../socket.js';
import SoundManager from './SoundManager.jsx';
import NicknameScreen from './NicknameScreen.jsx';
import WaitingRoom from './WaitingRoom.jsx';
import GameInProgress from './GameInProgress.jsx';
import ResultScreen from './ResultScreen.jsx';
import BombDefuse from '../games/BombDefuse/index.jsx';
import OneCarPlayerView from '../games/OneCarManyDrivers/PlayerView.jsx';
import SnakePlayerView from '../games/SnakeGame/PlayerView.jsx';
import DirectionChaosPlayerView from '../games/DirectionChaos/PlayerView.jsx';

function GameView({ gameType, gameState, roomState, myRole, myPuzzle }) {
  switch (gameType) {
    case 'bomb_defuse':
      return <BombDefuse isHost={false} roomState={roomState} gameState={gameState} myRole={myRole} myPuzzle={myPuzzle} />;
    case 'one_car':
      return <OneCarPlayerView gameState={gameState} myRole={myRole} />;
    case 'snake':
      return <SnakePlayerView gameState={gameState} myRole={myRole} />;
    case 'direction_chaos':
      return <DirectionChaosPlayerView gameState={gameState} myRole={myRole} />;
    default:
      return <div className="center-screen">Unknown game: {gameType}</div>;
  }
}

function FailOverlay({ result, onDone }) {
  useEffect(() => {
    const t = setTimeout(onDone, 2500);
    return () => clearTimeout(t);
  }, [onDone]);

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.95)',
      zIndex: 9999, display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      animation: 'slide-up 0.2s ease both',
    }}>
      <div style={{
        fontFamily: 'var(--font-heading)',
        fontSize: 'clamp(5rem, 25vw, 10rem)',
        color: 'var(--neon-pink)',
        textShadow: '0 0 80px rgba(255,0,110,0.9), 0 0 160px rgba(255,0,110,0.4)',
        lineHeight: 1, textAlign: 'center',
        animation: 'pulse-glow 0.4s ease-in-out infinite',
      }}>
        FAILED
      </div>
      <div style={{
        fontFamily: 'var(--font-heading)',
        fontSize: 'clamp(1.2rem, 5vw, 2rem)',
        color: 'var(--neon-yellow)',
        marginTop: '1.5rem', textAlign: 'center', padding: '0 2rem', maxWidth: '400px',
      }}>
        {result?.sarcasticLine || result?.message || 'You failed.'}
      </div>
    </div>
  );
}

function TauntOverlay({ message }) {
  return (
    <div style={{
      position: 'fixed', top: '28%', left: '50%',
      transform: 'translateX(-50%)',
      zIndex: 8888, pointerEvents: 'none',
      textAlign: 'center', padding: '0 1rem',
      animation: 'slide-up 0.2s ease both',
    }}>
      <div style={{
        fontFamily: 'var(--font-heading)',
        fontSize: 'clamp(1.3rem, 5vw, 2rem)',
        color: '#fff',
        textShadow: '0 0 30px rgba(255,0,110,0.9), 2px 2px 0 rgba(0,0,0,0.8)',
        background: 'rgba(0,0,0,0.88)',
        padding: '0.75rem 1.5rem', borderRadius: '12px',
        border: '2px solid var(--neon-pink)',
        boxShadow: '0 0 40px rgba(255,0,110,0.4)',
        maxWidth: '90vw', lineHeight: 1.3,
      }}>
        {message}
      </div>
    </div>
  );
}

export default function GamePage({ namespace, gameType }) {
  const socket = useMemo(() => createSocket(namespace), [namespace]);
  const [joined, setJoined] = useState(false);
  const [roomState, setRoomState] = useState(null);
  const [gameState, setGameState] = useState(null);
  const [gameResult, setGameResult] = useState(null);
  const [myRole, setMyRole] = useState(null);
  const [myPuzzle, setMyPuzzle] = useState(null);
  const [showFailOverlay, setShowFailOverlay] = useState(false);
  const [showTaunt, setShowTaunt] = useState(null);

  useEffect(() => {
    socket.connect();

    socket.on('room_state', (state) => {
      setRoomState(state);
      if (state.phase === 'waiting') {
        setGameResult(null);
        setGameState(null);
        setMyRole(null);
        setMyPuzzle(null);
        setShowFailOverlay(false);
        setShowTaunt(null);
      }
    });
    socket.on('game_state_update', setGameState);
    socket.on('role_assigned', ({ role, puzzle }) => {
      setMyRole(role);
      if (puzzle) setMyPuzzle(puzzle);
    });
    socket.on('game_result', (result) => {
      setGameResult(result);
      if (!result.won) setShowFailOverlay(true);
    });
    socket.on('taunt', ({ message }) => {
      setShowTaunt(message);
      setTimeout(() => setShowTaunt(null), 2200);
    });
    socket.on('stage_clear', ({ puzzles }) => {
      if (puzzles && socket.id && puzzles[socket.id]) {
        setMyPuzzle(puzzles[socket.id]);
      }
    });

    return () => {
      socket.off('room_state');
      socket.off('game_state_update');
      socket.off('role_assigned');
      socket.off('game_result');
      socket.off('taunt');
      socket.off('stage_clear');
      socket.disconnect();
    };
  }, [socket]);

  const ctx = { socket, roomState, myRole };
  const phase = roomState?.phase;
  const spectating = roomState?.spectating;

  let content;
  if (!joined) {
    content = <NicknameScreen socket={socket} onJoined={() => setJoined(true)} gameType={gameType} />;
  } else if (phase === 'playing' && spectating) {
    content = <GameInProgress roomState={roomState} gameType={gameType} />;
  } else if (phase === 'playing' && !spectating) {
    content = <GameView gameType={gameType} gameState={gameState} roomState={roomState} myRole={myRole} myPuzzle={myPuzzle} />;
  } else if (phase === 'result' || gameResult) {
    content = <ResultScreen result={gameResult} roomState={roomState} socket={socket} />;
  } else {
    content = <WaitingRoom roomState={roomState} socket={socket} gameType={gameType} />;
  }

  return (
    <GameContext.Provider value={ctx}>
      <SoundManager socket={socket} />
      {showFailOverlay && (
        <FailOverlay result={gameResult} onDone={() => setShowFailOverlay(false)} />
      )}
      {showTaunt && <TauntOverlay message={showTaunt} />}
      {content}
      {phase === 'playing' && !spectating && (
        <div style={{
          position: 'fixed', bottom: '0.4rem', left: '50%', transform: 'translateX(-50%)',
          fontFamily: 'var(--font-heading)', fontSize: '0.55rem', letterSpacing: '0.2em',
          color: 'rgba(255,190,11,0.28)', pointerEvents: 'none', zIndex: 50,
          whiteSpace: 'nowrap',
        }}>
          PATEL HALL DAY 2026 · B113
        </div>
      )}
    </GameContext.Provider>
  );
}
