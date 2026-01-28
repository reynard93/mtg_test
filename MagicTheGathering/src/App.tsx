import React, { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AppNavigator } from './navigation/AppNavigator';
import { LoadingScreen } from './screens/LoadingScreen';

export default function App() {
  const [loading, setLoading] = useState(true);
  const [loadingMessage, setLoadingMessage] = useState('Initializing...');

  useEffect(() => {
    initializeApp();
  }, []);

  async function initializeApp() {
    try {
      setLoadingMessage('Loading cards...');
      // Card database loads automatically on import
      await new Promise((resolve) => setTimeout(resolve, 500));
      
      setLoadingMessage('Ready!');
      await new Promise((resolve) => setTimeout(resolve, 300));
      
      setLoading(false);
    } catch (error) {
      console.error('Failed to initialize app:', error);
      setLoading(false);
    }
  }

  if (loading) {
    return <LoadingScreen message={loadingMessage} />;
  }

  return (
    <SafeAreaProvider>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <StatusBar style="light" />
        <AppNavigator />
      </GestureHandlerRootView>
    </SafeAreaProvider>
  );
}
