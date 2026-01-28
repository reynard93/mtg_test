import React, { useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from './types';
import { MainMenu } from '../screens/MainMenu';
import { GameScreen } from '../screens/GameScreen';
import { LoadingScreen } from '../screens/LoadingScreen';
import { useGameStore, usePlayerStore } from '../store';
import { createEmptyPlayer, Zone } from '../types';
import { theme } from '../components/ui/theme';

const Stack = createNativeStackNavigator<RootStackParamList>();

type Screen = 'menu' | 'game' | 'settings' | 'deckbuilder';

export function AppNavigator() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('menu');
  const { startGame, endGame } = useGameStore();
  const { addPlayer } = usePlayerStore();
  
  const handlePlay = () => {
    // Create players
    const player1 = createEmptyPlayer('player-1', 'Player', 20);
    const player2 = createEmptyPlayer('player-2', 'Opponent', 20);
    
    addPlayer(player1);
    addPlayer(player2);
    startGame([player1.id, player2.id]);
    
    setCurrentScreen('game');
  };
  
  const handleEndGame = () => {
    endGame();
    setCurrentScreen('menu');
  };
  
  if (currentScreen === 'menu') {
    return (
      <MainMenu
        onPlay={handlePlay}
        onDeckBuilder={() => setCurrentScreen('deckbuilder')}
        onMultiplayer={() => {}}
        onSettings={() => setCurrentScreen('settings')}
      />
    );
  }
  
  if (currentScreen === 'game') {
    return <GameScreen onEndGame={handleEndGame} />;
  }
  
  // Placeholder for other screens
  return (
    <MainMenu
      onPlay={handlePlay}
      onDeckBuilder={() => {}}
      onMultiplayer={() => {}}
      onSettings={() => {}}
    />
  );
}
