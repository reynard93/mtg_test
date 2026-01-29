import React, { useCallback } from 'react';
import { View, Text, StyleSheet, SafeAreaView } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../components/ui/theme';
import { useGameStore, usePlayerStore, useCombatStore } from '../store';
import { PhaseIndicator } from '../components/ui/PhaseIndicator';
import { LifeCounter } from '../components/ui/LifeCounter';
import { Button } from '../components/ui/Button';
import { ZoneCounter } from '../components/ui/ZoneCounter';
import { BattlefieldZone, HandZone } from '../components/Zones';
import { CardInstance } from '../types';

interface GameScreenProps {
  onEndGame: () => void;
}

export function GameScreen({ onEndGame }: GameScreenProps) {
  const { phase, step, turn, activePlayerId, passPriority, nextStep } = useGameStore();
  const { players, updateLife } = usePlayerStore();
  const { inCombat, attackers, blockers } = useCombatStore();
  
  const playerIds = Object.keys(players);
  const playerId = playerIds[0] || '';
  const opponentId = playerIds[1] || '';
  const player = players[playerId];
  const opponent = players[opponentId];
  
  // Get zone counts from player state
  const playerZones = {
    library: player?.library?.length || 40,
    graveyard: player?.graveyard?.length || 0,
    hand: player?.hand?.length || 7,
  };
  
  const opponentZones = {
    library: opponent?.library?.length || 40,
    graveyard: opponent?.graveyard?.length || 0,
    hand: opponent?.hand?.length || 7,
  };
  
  // Card interaction handlers
  const handleCardPress = useCallback((card: CardInstance) => {
    // TODO: Implement card selection/action logic
    console.log('Card pressed:', card.card.name);
  }, []);
  
  const handleCardLongPress = useCallback((card: CardInstance) => {
    // TODO: Show card details modal
    console.log('Card long pressed:', card.card.name);
  }, []);
  
  const handlePlayCard = useCallback((card: CardInstance, position: { x: number; y: number }) => {
    // TODO: Implement card play logic
    console.log('Play card:', card.card.name, 'at', position);
  }, []);
  
  // Get attacking/blocking creature IDs
  const attackingIds = attackers?.map(a => a.cardId) || [];
  const blockingIds = blockers?.map(b => b.cardId) || [];
  
  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={[theme.colors.background.primary, '#0a0a1a']}
        style={styles.gradient}
      >
        {/* Opponent Area */}
        <Animated.View entering={FadeIn.delay(100)} style={styles.opponentArea}>
          {/* Opponent Info Bar */}
          <View style={styles.playerInfoBar}>
            <View style={styles.playerIdentity}>
              <View style={styles.avatarPlaceholder}>
                <Text style={styles.avatarText}>
                  {(opponent?.name || 'O')[0].toUpperCase()}
                </Text>
              </View>
              <Text style={styles.playerName}>{opponent?.name || 'Opponent'}</Text>
            </View>
            <View style={styles.zoneCounters}>
              <ZoneCounter zone="library" count={opponentZones.library} />
              <ZoneCounter zone="graveyard" count={opponentZones.graveyard} />
              <ZoneCounter zone="hand" count={opponentZones.hand} />
            </View>
            <LifeCounter
              life={opponent?.life || 20}
              onChange={(delta) => opponent && updateLife(opponent.id, delta)}
              playerId={opponent?.id || ''}
            />
          </View>
          
          {/* Opponent Hand (hidden) */}
          <HandZone
            playerId={opponentId}
            isOpponentHand={true}
          />
          
          {/* Opponent Battlefield */}
          <View style={styles.battlefield}>
            <BattlefieldZone 
              playerId={opponentId}
              isOpponent={true}
              onCardPress={handleCardPress}
              onCardLongPress={handleCardLongPress}
              attackingCreatureIds={attackingIds}
              blockingCreatureIds={blockingIds}
            />
          </View>
        </Animated.View>
        
        {/* Center - Phase & Stack */}
        <Animated.View entering={FadeIn.delay(200)} style={styles.centerArea}>
          <PhaseIndicator
            phase={phase}
            step={step}
            isActive={activePlayerId === player?.id}
            mode="compact"
          />
          <View style={styles.turnInfo}>
            <Text style={styles.turnText}>Turn {turn}</Text>
            {inCombat && (
              <View style={styles.combatBadge}>
                <Text style={styles.combatText}>COMBAT</Text>
              </View>
            )}
          </View>
        </Animated.View>
        
        {/* Player Area */}
        <Animated.View entering={FadeIn.delay(300)} style={styles.playerArea}>
          {/* Player Battlefield */}
          <View style={styles.battlefield}>
            <BattlefieldZone 
              playerId={playerId}
              onCardPress={handleCardPress}
              onCardLongPress={handleCardLongPress}
              attackingCreatureIds={attackingIds}
              blockingCreatureIds={blockingIds}
            />
          </View>
          
          {/* Hand Zone */}
          <HandZone
            playerId={playerId}
            onCardPress={handleCardPress}
            onCardLongPress={handleCardLongPress}
            onCardDrop={handlePlayCard}
          />
          
          {/* Player Info Bar */}
          <View style={styles.playerInfoBar}>
            <View style={styles.playerIdentity}>
              <View style={[styles.avatarPlaceholder, styles.avatarActive]}>
                <Text style={styles.avatarText}>
                  {(player?.name || 'Y')[0].toUpperCase()}
                </Text>
              </View>
              <Text style={[styles.playerName, activePlayerId === player?.id && styles.playerNameActive]}>
                {player?.name || 'You'}
              </Text>
            </View>
            <View style={styles.zoneCounters}>
              <ZoneCounter zone="library" count={playerZones.library} />
              <ZoneCounter zone="graveyard" count={playerZones.graveyard} />
            </View>
            <LifeCounter
              life={player?.life || 20}
              onChange={(delta) => player && updateLife(player.id, delta)}
              playerId={player?.id || ''}
            />
          </View>
        </Animated.View>
        
        {/* Controls */}
        <Animated.View entering={FadeIn.delay(400)} style={styles.controls}>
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
        </Animated.View>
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
    paddingHorizontal: 8,
    paddingTop: 4,
  },
  playerArea: {
    flex: 1,
    paddingHorizontal: 8,
    paddingBottom: 4,
  },
  centerArea: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: theme.colors.border.default,
    backgroundColor: 'rgba(0,0,0,0.2)',
  },
  turnInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  turnText: {
    color: theme.colors.text.secondary,
    fontSize: 14,
    fontWeight: '600',
  },
  combatBadge: {
    backgroundColor: theme.colors.semantic.danger,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  combatText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  playerInfoBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6,
    paddingHorizontal: 4,
    gap: 8,
  },
  playerIdentity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minWidth: 100,
  },
  avatarPlaceholder: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: theme.colors.background.elevated,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: theme.colors.border.default,
  },
  avatarActive: {
    borderColor: theme.colors.accent.gold,
  },
  avatarText: {
    color: theme.colors.text.primary,
    fontSize: 14,
    fontWeight: 'bold',
  },
  playerName: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text.secondary,
  },
  playerNameActive: {
    color: theme.colors.text.gold,
  },
  zoneCounters: {
    flexDirection: 'row',
    gap: 4,
    flex: 1,
    justifyContent: 'center',
  },
  battlefield: {
    flex: 1,
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    padding: 8,
    paddingBottom: 12,
    borderTopWidth: 1,
    borderColor: theme.colors.border.default,
  },
});
