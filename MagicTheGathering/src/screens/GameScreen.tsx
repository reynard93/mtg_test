import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../components/ui/theme';
import { useGameStore, usePlayerStore, useCombatStore } from '../store';
import { PhaseIndicator } from '../components/ui/PhaseIndicator';
import { LifeCounter } from '../components/ui/LifeCounter';
import { Button } from '../components/ui/Button';
import { PHASE_NAMES, STEP_NAMES } from '../engine/phases';

interface GameScreenProps {
  onEndGame: () => void;
}

export function GameScreen({ onEndGame }: GameScreenProps) {
  const { phase, step, turn, activePlayerId, passPriority, nextStep } = useGameStore();
  const { players, updateLife } = usePlayerStore();
  const { inCombat } = useCombatStore();
  
  const playerIds = Object.keys(players);
  const player = players[playerIds[0]];
  const opponent = players[playerIds[1]];
  
  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={[theme.colors.background.primary, '#0a0a1a']}
        style={styles.gradient}
      >
        {/* Opponent Area */}
        <View style={styles.opponentArea}>
          <View style={styles.playerInfo}>
            <Text style={styles.playerName}>{opponent?.name || 'Opponent'}</Text>
            <LifeCounter
              life={opponent?.life || 20}
              onChange={(delta) => opponent && updateLife(opponent.id, delta)}
              playerId={opponent?.id || ''}
            />
          </View>
          <View style={styles.battlefield}>
            <Text style={styles.zoneLabel}>Opponent's Battlefield</Text>
          </View>
        </View>
        
        {/* Center - Phase & Stack */}
        <View style={styles.centerArea}>
          <PhaseIndicator
            phase={phase}
            step={step}
            isActive={activePlayerId === player?.id}
          />
          <Text style={styles.turnText}>Turn {turn}</Text>
          {inCombat && <Text style={styles.combatText}>COMBAT</Text>}
        </View>
        
        {/* Player Area */}
        <View style={styles.playerArea}>
          <View style={styles.battlefield}>
            <Text style={styles.zoneLabel}>Your Battlefield</Text>
          </View>
          <View style={styles.handArea}>
            <Text style={styles.zoneLabel}>Hand ({player?.hand.length || 0} cards)</Text>
          </View>
          <View style={styles.playerInfo}>
            <Text style={styles.playerName}>{player?.name || 'You'}</Text>
            <LifeCounter
              life={player?.life || 20}
              onChange={(delta) => player && updateLife(player.id, delta)}
              playerId={player?.id || ''}
            />
          </View>
        </View>
        
        {/* Controls */}
        <View style={styles.controls}>
          <Button
            variant="secondary"
            size="sm"
            onPress={() => nextStep()}
          >
            Next Step
          </Button>
          <Button
            variant="primary"
            size="sm"
            onPress={() => playerIds[1] && passPriority(playerIds[1])}
          >
            Pass
          </Button>
          <Button
            variant="danger"
            size="sm"
            onPress={onEndGame}
          >
            Concede
          </Button>
        </View>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.primary,
  },
  gradient: {
    flex: 1,
  },
  opponentArea: {
    flex: 1,
    padding: 8,
  },
  playerArea: {
    flex: 1,
    padding: 8,
  },
  centerArea: {
    alignItems: 'center',
    paddingVertical: 8,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: theme.colors.border.default,
  },
  playerInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  playerName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  battlefield: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: 8,
    margin: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  handArea: {
    height: 80,
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: 8,
    margin: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  zoneLabel: {
    color: theme.colors.text.tertiary,
    fontSize: 12,
  },
  turnText: {
    color: theme.colors.text.secondary,
    fontSize: 12,
    marginTop: 4,
  },
  combatText: {
    color: theme.colors.semantic.danger,
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 4,
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    padding: 8,
    borderTopWidth: 1,
    borderColor: theme.colors.border.default,
  },
});
