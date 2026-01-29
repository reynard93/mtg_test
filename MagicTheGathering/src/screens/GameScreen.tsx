import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
  FadeIn,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../components/ui/theme';
import { useGameStore, usePlayerStore, useCombatStore } from '../store';
import { PhaseIndicator } from '../components/ui/PhaseIndicator';
import { LifeCounter } from '../components/ui/LifeCounter';
import { Button } from '../components/ui/Button';
import { ZoneCounter } from '../components/ui/ZoneCounter';
import { PHASE_NAMES, STEP_NAMES } from '../engine/phases';

interface GameScreenProps {
  onEndGame: () => void;
}

// Card placeholder component for empty slots
function CardSlot({ isEmpty = true }: { isEmpty?: boolean }) {
  return (
    <View style={styles.cardSlot}>
      {isEmpty && (
        <View style={styles.cardSlotInner}>
          <Text style={styles.cardSlotText}>+</Text>
        </View>
      )}
    </View>
  );
}

// Zone row with scrollable card slots
function BattlefieldZone({ 
  label, 
  cardCount = 0,
  color,
}: { 
  label: string; 
  cardCount?: number;
  color?: string;
}) {
  const slots = Math.max(cardCount, 4); // Show at least 4 slots
  
  return (
    <View style={styles.battlefieldZone}>
      <View style={styles.zoneHeader}>
        <View style={[styles.zoneIndicator, color ? { backgroundColor: color } : null]} />
        <Text style={styles.zoneLabelText}>{label}</Text>
        <Text style={styles.zoneCount}>{cardCount}</Text>
      </View>
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.zoneCards}
      >
        {Array.from({ length: slots }).map((_, i) => (
          <CardSlot key={i} isEmpty={i >= cardCount} />
        ))}
      </ScrollView>
    </View>
  );
}

export function GameScreen({ onEndGame }: GameScreenProps) {
  const { phase, step, turn, activePlayerId, passPriority, nextStep } = useGameStore();
  const { players, updateLife } = usePlayerStore();
  const { inCombat } = useCombatStore();
  
  const playerIds = Object.keys(players);
  const player = players[playerIds[0]];
  const opponent = players[playerIds[1]];
  
  // Simulated zone counts (would come from actual game state)
  const playerZones = {
    creatures: player?.battlefield?.filter((c: any) => c?.type === 'creature')?.length || 0,
    lands: player?.battlefield?.filter((c: any) => c?.type === 'land')?.length || 0,
    other: player?.battlefield?.filter((c: any) => c?.type !== 'creature' && c?.type !== 'land')?.length || 0,
    library: player?.library?.length || 40,
    graveyard: player?.graveyard?.length || 0,
    hand: player?.hand?.length || 7,
  };
  
  const opponentZones = {
    creatures: opponent?.battlefield?.filter((c: any) => c?.type === 'creature')?.length || 0,
    lands: opponent?.battlefield?.filter((c: any) => c?.type === 'land')?.length || 0,
    other: opponent?.battlefield?.filter((c: any) => c?.type !== 'creature' && c?.type !== 'land')?.length || 0,
    library: opponent?.library?.length || 40,
    graveyard: opponent?.graveyard?.length || 0,
    hand: opponent?.hand?.length || 7,
  };
  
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
          
          {/* Opponent Battlefield */}
          <View style={styles.battlefield}>
            <BattlefieldZone 
              label="Creatures" 
              cardCount={opponentZones.creatures}
              color={theme.colors.mana.green}
            />
            <BattlefieldZone 
              label="Lands" 
              cardCount={opponentZones.lands}
              color={theme.colors.mana.colorless}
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
              label="Creatures" 
              cardCount={playerZones.creatures}
              color={theme.colors.mana.green}
            />
            <BattlefieldZone 
              label="Lands" 
              cardCount={playerZones.lands}
              color={theme.colors.mana.colorless}
            />
          </View>
          
          {/* Hand Area */}
          <View style={styles.handArea}>
            <View style={styles.handHeader}>
              <Text style={styles.handLabel}>Hand</Text>
              <Text style={styles.handCount}>{playerZones.hand} cards</Text>
            </View>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.handCards}
            >
              {Array.from({ length: Math.max(playerZones.hand, 1) }).map((_, i) => (
                <View key={i} style={styles.handCard}>
                  <LinearGradient
                    colors={['#3D3347', '#2D2636']}
                    style={styles.handCardGradient}
                  />
                </View>
              ))}
            </ScrollView>
          </View>
          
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
    gap: 4,
  },
  battlefieldZone: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.15)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.border.subtle,
    borderStyle: 'dashed',
    overflow: 'hidden',
  },
  zoneHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: 'rgba(0,0,0,0.2)',
    gap: 6,
  },
  zoneIndicator: {
    width: 3,
    height: 12,
    borderRadius: 2,
    backgroundColor: theme.colors.accent.gold,
  },
  zoneLabelText: {
    color: theme.colors.text.tertiary,
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    flex: 1,
  },
  zoneCount: {
    color: theme.colors.text.secondary,
    fontSize: 11,
    fontWeight: 'bold',
    fontFamily: theme.typography.fontFamily.mono,
  },
  zoneCards: {
    flexDirection: 'row',
    padding: 6,
    gap: 6,
  },
  cardSlot: {
    width: 45,
    height: 63,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: theme.colors.border.subtle,
    borderStyle: 'dashed',
    backgroundColor: 'rgba(255,255,255,0.02)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardSlotInner: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardSlotText: {
    color: theme.colors.text.tertiary,
    fontSize: 16,
    opacity: 0.5,
  },
  handArea: {
    height: 90,
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: 8,
    marginTop: 4,
    borderWidth: 1,
    borderColor: theme.colors.border.subtle,
  },
  handHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingTop: 6,
    paddingBottom: 2,
  },
  handLabel: {
    color: theme.colors.text.tertiary,
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  handCount: {
    color: theme.colors.text.secondary,
    fontSize: 10,
  },
  handCards: {
    flexDirection: 'row',
    paddingHorizontal: 8,
    paddingBottom: 8,
    gap: 6,
  },
  handCard: {
    width: 40,
    height: 56,
    borderRadius: 4,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: theme.colors.border.default,
    ...theme.shadows.sm,
  },
  handCardGradient: {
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
