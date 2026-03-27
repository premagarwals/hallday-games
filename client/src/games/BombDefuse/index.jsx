// FILE: /home/garuda/Documents/workspace/hallday/client/src/games/BombDefuse/index.jsx
import React from 'react';
import PlayerView from './PlayerView.jsx';

export default function BombDefuse({ roomState, gameState, myRole, myPuzzle, isHost }) {
  return <PlayerView roomState={roomState} gameState={gameState} myRole={myRole} myPuzzle={myPuzzle} />;
}
