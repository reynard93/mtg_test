import React, { useState, useCallback, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from './types';
import { MainMenu } from '../screens/MainMenu';
import { GameScreen } from '../screens/GameScreen';
import { LoadingScreen } from '../screens/LoadingScreen';
import { useGameStore, usePlayerStore } from '../store';
import { initializeGameStores } from '../utils/gameSeeder';
import { BasicBot } from '../ai/BasicBot';
import { theme } from '../components/ui/theme';

const Stack = createNativeStackNavigator<RootStackParamList>();

type Screen = 'menu' | 'game' | 'settings' | 'deckbuilder';

export function AppNavigator() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('menu');
  const [bot, setBot] = useState<BasicBot | null>(null);
  const { startGame, endGame, phase, activePlayerId } = useGameStore();
  const { addPlayer } = usePlayerStore();
  
  const handlePlay = () => {
    // Initialize game with seeded cards
    const { playerId, opponentId } = initializeGameStores('Player', 'Opponent');
    
    // Start the game
    startGame([playerId, opponentId]);
    
    // Create bot for opponent
    const newBot = new BasicBot(opponentId, playerId);
    setBot(newBot);
    
    setCurrentScreen('game');
  };
  
  const handleEndGame = () => {
    endGame();
    setBot(null);
    setCurrentScreen('menu');
  };

  // Bot turn handling
  useEffect(() => {
    if (!bot || !activePlayerId) return;

    // Check if it's the bot's turn
    const isBotTurn = bot['botId'] === activePlayerId;
    
    if (isBotTurn) {
      // Small delay to make bot feel more natural
      const timer = setTimeout(() => {
        bot.takeTurn();
      }, 1000);
      
      return () => clearTimeout(timer);
    }
  }, [bot, activePlayerId, phase]);
  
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
