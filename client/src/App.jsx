// FILE: /home/garuda/Documents/workspace/hallday/client/src/App.jsx
import React, { createContext, useContext } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import InvitePage from './components/InvitePage.jsx';
import GamePage from './components/GamePage.jsx';

export const GameContext = createContext(null);
export function useGame() { return useContext(GameContext); }

const GAME_ROUTES = [
  { path: '/bomb-defuse',     namespace: '/bomb-defuse',     gameType: 'bomb_defuse' },
  { path: '/one-car',         namespace: '/one-car',         gameType: 'one_car' },
  { path: '/snake',           namespace: '/snake',           gameType: 'snake' },
  { path: '/direction-chaos', namespace: '/direction-chaos', gameType: 'direction_chaos' },
];

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<InvitePage />} />
        {GAME_ROUTES.map(({ path, namespace, gameType }) => (
          <Route key={path} path={path} element={<GamePage namespace={namespace} gameType={gameType} />} />
        ))}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
