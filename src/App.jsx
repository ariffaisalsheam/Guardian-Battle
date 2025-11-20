import React, { useState, useEffect, useMemo } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Client } from 'boardgame.io/react';
import { Local } from 'boardgame.io/multiplayer';
import { RandomBot } from 'boardgame.io/ai';
import { GuardianBattle } from './game/Game';
import { BattleBoard } from './game/Board';
import { AuthProvider, useAuth } from './context/AuthContext';
import { getUserData } from './services/marketplaceService';
import PrivateRoute from './components/PrivateRoute';
import Login from './pages/Login';
import Home from './pages/Home';
import Marketplace from './pages/Marketplace';
import Leaderboard from './pages/Leaderboard';
import Achievements from './pages/Achievements';
import { ToastProvider } from './context/ToastContext';
import ErrorBoundary from './components/ErrorBoundary';

const GameContainer = () => {
  const { currentUser } = useAuth();
  const [userData, setUserData] = useState(null);
  const searchParams = new URLSearchParams(window.location.search);
  const difficulty = searchParams.get('difficulty') || 'medium';

  useEffect(() => {
    if (currentUser) {
      getUserData(currentUser.uid).then(data => {
        setUserData(data);
      });
    }
  }, [currentUser]);

  // Create Client dynamically with setupData
  const GuardianBattleClient = useMemo(() => {
    if (!userData) return null;

    const setupData = { ...userData, difficulty };

    return Client({
      game: {
        ...GuardianBattle,
        setup: (ctx) => {
          // Pass setupData directly to the original setup
          return GuardianBattle.setup(ctx, setupData);
        }
      },
      board: BattleBoard,
      multiplayer: Local({
        bots: {
          '1': RandomBot,
        },
      }),
      debug: false,
    });
  }, [userData, difficulty]);

  if (!userData || !GuardianBattleClient) {
    return <div className="flex items-center justify-center h-screen bg-black text-white text-xl">Loading system...</div>;
  }

  return (
    <div className="w-screen h-screen bg-black">
      <GuardianBattleClient playerID="0" />
    </div>
  );
};

import Layout from './components/Layout';
import Profile from './pages/Profile';
import Lobby from './pages/Lobby';
import PracticeModeSetup from './pages/PracticeModeSetup';
import GameGuide from './pages/GameGuide';

import MultiplayerBoard from './game/MultiplayerBoard';

const App = () => {
  return (
    <ErrorBoundary>
      <Router>
        <AuthProvider>
          <ToastProvider>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/guide" element={<GameGuide />} />

              <Route element={<PrivateRoute><Layout /></PrivateRoute>}>
                <Route path="/" element={<Home />} />
                <Route path="/lobby" element={<Lobby />} />
                <Route path="/practice" element={<PracticeModeSetup />} />
                <Route path="/game" element={<GameContainer />} />
                <Route path="/battle/:battleId" element={<MultiplayerBoard />} />
                <Route path="/marketplace" element={<Marketplace />} />
                <Route path="/leaderboard" element={<Leaderboard />} />
                <Route path="/achievements" element={<Achievements />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/profile/:userId" element={<Profile />} />
              </Route>
            </Routes>
          </ToastProvider>
        </AuthProvider>
      </Router>
    </ErrorBoundary>
  );
};

export default App;
