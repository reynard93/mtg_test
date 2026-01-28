import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withRepeat,
  withSequence,
  Easing,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from './theme';

// =============================================================================
// TYPES
// =============================================================================

// Internal types for component (accepts string values from enum)
type PhaseValue = string;
type StepValue = string | null;

interface PhaseIndicatorProps {
  phase: PhaseValue;
  step: StepValue;
  isActive: boolean;
  mode?: 'compact' | 'full';
}

// Internal normalized phase type for display
type NormalizedPhase = 
  | 'beginning'
  | 'precombat_main'
  | 'combat'
  | 'postcombat_main'
  | 'ending';

type NormalizedStep =
  | 'untap'
  | 'upkeep'
  | 'draw'
  | 'main'
  | 'begin_combat'
  | 'declare_attackers'
  | 'declare_blockers'
  | 'first_strike_damage'
  | 'combat_damage'
  | 'end_combat'
  | 'end'
  | 'cleanup';

// =============================================================================
// PHASE DATA
// =============================================================================

interface PhaseData {
  label: string;
  shortLabel: string;
  steps: NormalizedStep[];
}

const PHASES: Record<NormalizedPhase, PhaseData> = {
  beginning: {
    label: 'Beginning',
    shortLabel: 'BEG',
    steps: ['untap', 'upkeep', 'draw'],
  },
  precombat_main: {
    label: 'Main 1',
    shortLabel: 'M1',
    steps: ['main'],
  },
  combat: {
    label: 'Combat',
    shortLabel: 'CMB',
    steps: ['begin_combat', 'declare_attackers', 'declare_blockers', 'first_strike_damage', 'combat_damage', 'end_combat'],
  },
  postcombat_main: {
    label: 'Main 2',
    shortLabel: 'M2',
    steps: ['main'],
  },
  ending: {
    label: 'Ending',
    shortLabel: 'END',
    steps: ['end', 'cleanup'],
  },
};

const STEP_LABELS: Record<NormalizedStep, string> = {
  untap: 'Untap',
  upkeep: 'Upkeep',
  draw: 'Draw',
  main: 'Main',
  begin_combat: 'Begin Combat',
  declare_attackers: 'Attackers',
  declare_blockers: 'Blockers',
  first_strike_damage: 'First Strike',
  combat_damage: 'Damage',
  end_combat: 'End Combat',
  end: 'End Step',
  cleanup: 'Cleanup',
};

const PHASE_ORDER: NormalizedPhase[] = [
  'beginning',
  'precombat_main',
  'combat',
  'postcombat_main',
  'ending',
];

// Maps game Phase enum values to normalized phases
function normalizePhase(phase: PhaseValue): NormalizedPhase {
  const mapping: Record<string, NormalizedPhase> = {
    'Beginning': 'beginning',
    'Precombat Main': 'precombat_main',
    'Combat': 'combat',
    'Postcombat Main': 'postcombat_main',
    'Ending': 'ending',
    // Also support the normalized names directly
    'beginning': 'beginning',
    'precombat_main': 'precombat_main',
    'combat': 'combat',
    'postcombat_main': 'postcombat_main',
    'ending': 'ending',
  };
  return mapping[phase] || 'beginning';
}

// Maps game Step enum values to normalized steps
function normalizeStep(step: StepValue): NormalizedStep {
  if (!step) return 'main';
  const mapping: Record<string, NormalizedStep> = {
    'Untap': 'untap',
    'Upkeep': 'upkeep',
    'Draw': 'draw',
    'Begin Combat': 'begin_combat',
    'Declare Attackers': 'declare_attackers',
    'Declare Blockers': 'declare_blockers',
    'First Strike Damage': 'first_strike_damage',
    'Combat Damage': 'combat_damage',
    'End Combat': 'end_combat',
    'End Step': 'end',
    'Cleanup': 'cleanup',
    // Also support the normalized names directly
    'untap': 'untap',
    'upkeep': 'upkeep',
    'draw': 'draw',
    'main': 'main',
    'begin_combat': 'begin_combat',
    'declare_attackers': 'declare_attackers',
    'declare_blockers': 'declare_blockers',
    'first_strike_damage': 'first_strike_damage',
    'combat_damage': 'combat_damage',
    'end_combat': 'end_combat',
    'end': 'end',
    'cleanup': 'cleanup',
  };
  return mapping[step] || 'main';
}

// =============================================================================
// COMPONENT
// =============================================================================

export function PhaseIndicator({
  phase,
  step,
  isActive,
  mode = 'full',
}: PhaseIndicatorProps): React.ReactElement {
  const normalizedPhase = normalizePhase(phase);
  const normalizedStep = normalizeStep(step);
  
  const pulseOpacity = useSharedValue(1);
  const glowIntensity = useSharedValue(0);

  useEffect(() => {
    if (isActive) {
      pulseOpacity.value = withRepeat(
        withSequence(
          withTiming(0.6, { duration: 800, easing: Easing.inOut(Easing.ease) }),
          withTiming(1, { duration: 800, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      );
      glowIntensity.value = withTiming(1, { duration: 300 });
    } else {
      pulseOpacity.value = withTiming(1, { duration: 200 });
      glowIntensity.value = withTiming(0, { duration: 200 });
    }
  }, [isActive, pulseOpacity, glowIntensity]);

  const animatedGlowStyle = useAnimatedStyle(() => ({
    opacity: glowIntensity.value * 0.5,
  }));

  if (mode === 'compact') {
    return (
      <View style={styles.compactContainer}>
        <LinearGradient
          colors={['#241E2B', '#1A1520']}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={styles.compactBackground}
        />
        <Animated.View style={[styles.compactGlow, animatedGlowStyle]} />
        <Text style={styles.compactPhase}>{PHASES[normalizedPhase].shortLabel}</Text>
        <View style={styles.compactDivider} />
        <Text style={styles.compactStep}>{STEP_LABELS[normalizedStep]}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Background */}
      <LinearGradient
        colors={['#241E2B', '#1A1520']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={styles.background}
      />

      {/* Active glow */}
      <Animated.View style={[styles.activeGlow, animatedGlowStyle]} />

      {/* Border */}
      <View style={styles.border} />

      {/* Phase timeline */}
      <View style={styles.timeline}>
        {PHASE_ORDER.map((p, index) => {
          const isCurrentPhase = p === normalizedPhase;
          const isPastPhase = PHASE_ORDER.indexOf(p) < PHASE_ORDER.indexOf(normalizedPhase);

          return (
            <React.Fragment key={p}>
              <PhaseNode
                phase={p}
                isCurrent={isCurrentPhase}
                isPast={isPastPhase}
                isActive={isActive && isCurrentPhase}
              />
              {index < PHASE_ORDER.length - 1 && (
                <PhaseConnector isPast={isPastPhase || isCurrentPhase} />
              )}
            </React.Fragment>
          );
        })}
      </View>

      {/* Current step label */}
      <View style={styles.stepContainer}>
        <Text style={styles.stepLabel}>{STEP_LABELS[normalizedStep]}</Text>
      </View>
    </View>
  );
}

// =============================================================================
// SUB-COMPONENTS
// =============================================================================

interface PhaseNodeProps {
  phase: NormalizedPhase;
  isCurrent: boolean;
  isPast: boolean;
  isActive: boolean;
}

function PhaseNode({ phase, isCurrent, isPast, isActive }: PhaseNodeProps): React.ReactElement {
  const pulseScale = useSharedValue(1);

  useEffect(() => {
    if (isActive) {
      pulseScale.value = withRepeat(
        withSequence(
          withTiming(1.2, { duration: 600, easing: Easing.inOut(Easing.ease) }),
          withTiming(1, { duration: 600, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      );
    } else {
      pulseScale.value = withTiming(1, { duration: 200 });
    }
  }, [isActive, pulseScale]);

  const animatedNodeStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
  }));

  return (
    <View style={styles.nodeContainer}>
      <Animated.View
        style={[
          styles.node,
          isPast && styles.nodePast,
          isCurrent && styles.nodeCurrent,
          animatedNodeStyle,
        ]}
      >
        {isCurrent && (
          <View style={styles.nodeInner} />
        )}
      </Animated.View>
      <Text
        style={[
          styles.nodeLabel,
          isPast && styles.nodeLabelPast,
          isCurrent && styles.nodeLabelCurrent,
        ]}
      >
        {PHASES[phase].shortLabel}
      </Text>
    </View>
  );
}

interface PhaseConnectorProps {
  isPast: boolean;
}

function PhaseConnector({ isPast }: PhaseConnectorProps): React.ReactElement {
  return (
    <View
      style={[
        styles.connector,
        isPast && styles.connectorPast,
      ]}
    />
  );
}

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  container: {
    height: 80,
    borderRadius: theme.borderRadius.lg,
    overflow: 'hidden',
    ...theme.shadows.md,
  } as ViewStyle,
  background: {
    ...StyleSheet.absoluteFillObject,
  } as ViewStyle,
  activeGlow: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: theme.colors.accent.gold,
  } as ViewStyle,
  border: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border.goldMuted,
  } as ViewStyle,
  timeline: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.spacing[4],
    paddingTop: theme.spacing[3],
  } as ViewStyle,
  nodeContainer: {
    alignItems: 'center',
  } as ViewStyle,
  node: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: theme.colors.border.subtle,
    borderWidth: 2,
    borderColor: theme.colors.border.default,
    justifyContent: 'center',
    alignItems: 'center',
  } as ViewStyle,
  nodePast: {
    backgroundColor: theme.colors.accent.goldDark,
    borderColor: theme.colors.accent.gold,
  } as ViewStyle,
  nodeCurrent: {
    backgroundColor: theme.colors.accent.gold,
    borderColor: theme.colors.accent.goldLight,
    ...theme.shadows.glow,
  } as ViewStyle,
  nodeInner: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: theme.colors.text.inverse,
  } as ViewStyle,
  nodeLabel: {
    fontSize: theme.typography.fontSize.xs,
    fontWeight: theme.typography.fontWeight.medium,
    color: theme.colors.text.tertiary,
    marginTop: theme.spacing[1],
    letterSpacing: theme.typography.letterSpacing.wide,
  } as TextStyle,
  nodeLabelPast: {
    color: theme.colors.text.secondary,
  } as TextStyle,
  nodeLabelCurrent: {
    color: theme.colors.text.gold,
    fontWeight: theme.typography.fontWeight.bold,
  } as TextStyle,
  connector: {
    width: 24,
    height: 2,
    backgroundColor: theme.colors.border.subtle,
    marginHorizontal: theme.spacing[1],
    marginBottom: theme.spacing[4],
  } as ViewStyle,
  connectorPast: {
    backgroundColor: theme.colors.accent.goldDark,
  } as ViewStyle,
  stepContainer: {
    alignItems: 'center',
    paddingBottom: theme.spacing[2],
  } as ViewStyle,
  stepLabel: {
    fontSize: theme.typography.fontSize.sm,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.text.primary,
    textTransform: 'uppercase',
    letterSpacing: theme.typography.letterSpacing.wider,
  } as TextStyle,

  // Compact mode styles
  compactContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 32,
    paddingHorizontal: theme.spacing[3],
    borderRadius: theme.borderRadius.md,
    overflow: 'hidden',
    ...theme.shadows.sm,
  } as ViewStyle,
  compactBackground: {
    ...StyleSheet.absoluteFillObject,
  } as ViewStyle,
  compactGlow: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: theme.colors.accent.gold,
  } as ViewStyle,
  compactPhase: {
    fontSize: theme.typography.fontSize.xs,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.text.gold,
    letterSpacing: theme.typography.letterSpacing.wide,
  } as TextStyle,
  compactDivider: {
    width: 1,
    height: 16,
    backgroundColor: theme.colors.border.default,
    marginHorizontal: theme.spacing[2],
  } as ViewStyle,
  compactStep: {
    fontSize: theme.typography.fontSize.xs,
    fontWeight: theme.typography.fontWeight.medium,
    color: theme.colors.text.secondary,
  } as TextStyle,
});

export default PhaseIndicator;
