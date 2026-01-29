import React, { useCallback } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withDelay,
  withSequence,
  withRepeat,
  FadeIn,
  FadeInDown,
  Easing,
  interpolate,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { theme } from '../components/ui/theme';

interface MainMenuProps {
  onPlay: () => void;
  onDeckBuilder: () => void;
  onMultiplayer: () => void;
  onSettings: () => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function MainMenu({ onPlay, onDeckBuilder, onMultiplayer, onSettings }: MainMenuProps) {
  // Title glow animation
  const titleGlow = useSharedValue(0);
  
  React.useEffect(() => {
    titleGlow.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 2000, easing: Easing.inOut(Easing.ease) }),
        withTiming(0, { duration: 2000, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );
  }, [titleGlow]);
  
  const titleAnimatedStyle = useAnimatedStyle(() => ({
    textShadowRadius: interpolate(titleGlow.value, [0, 1], [4, 12]),
    textShadowColor: `rgba(201, 162, 39, ${interpolate(titleGlow.value, [0, 1], [0.5, 0.8])})`,
  }));
  
  return (
    <LinearGradient
      colors={[theme.colors.background.primary, '#0a0a1a']}
      style={styles.container}
    >
      {/* Animated Header */}
      <Animated.View 
        entering={FadeIn.delay(100).duration(800)}
        style={styles.header}
      >
        <Animated.Text style={[styles.title, titleAnimatedStyle]}>
          Magic: The Gathering
        </Animated.Text>
        <Animated.Text 
          entering={FadeInDown.delay(400).duration(600)}
          style={styles.subtitle}
        >
          React Native Edition
        </Animated.Text>
      </Animated.View>
      
      {/* Animated Menu Buttons */}
      <View style={styles.menu}>
        <AnimatedMenuButton 
          title="Play" 
          onPress={onPlay} 
          primary 
          delay={500}
        />
        <AnimatedMenuButton 
          title="Deck Builder" 
          onPress={onDeckBuilder}
          delay={600}
        />
        <AnimatedMenuButton 
          title="Multiplayer" 
          onPress={onMultiplayer}
          delay={700}
        />
        <AnimatedMenuButton 
          title="Settings" 
          onPress={onSettings}
          delay={800}
        />
      </View>
      
      {/* Animated Footer */}
      <Animated.View 
        entering={FadeIn.delay(1000).duration(500)}
        style={styles.footer}
      >
        <Text style={styles.footerText}>v1.0.0</Text>
      </Animated.View>
    </LinearGradient>
  );
}

interface AnimatedMenuButtonProps {
  title: string;
  onPress: () => void;
  primary?: boolean;
  delay?: number;
}

function AnimatedMenuButton({ title, onPress, primary, delay = 0 }: AnimatedMenuButtonProps) {
  const pressed = useSharedValue(0);
  const shimmerPosition = useSharedValue(0);
  
  // Shimmer animation for primary button
  React.useEffect(() => {
    if (primary) {
      shimmerPosition.value = withRepeat(
        withDelay(
          2000,
          withTiming(1, { duration: 1000, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        false
      );
    }
  }, [primary, shimmerPosition]);
  
  const handlePressIn = useCallback(() => {
    pressed.value = withSpring(1, { damping: 15, stiffness: 400 });
  }, [pressed]);
  
  const handlePressOut = useCallback(() => {
    pressed.value = withSpring(0, { damping: 15, stiffness: 300 });
  }, [pressed]);
  
  const handlePress = useCallback(() => {
    Haptics.impactAsync(
      primary 
        ? Haptics.ImpactFeedbackStyle.Medium 
        : Haptics.ImpactFeedbackStyle.Light
    );
    onPress();
  }, [onPress, primary]);
  
  const animatedContainerStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: interpolate(pressed.value, [0, 1], [1, 0.96]) },
    ],
  }));
  
  const animatedGlowStyle = useAnimatedStyle(() => ({
    opacity: primary ? interpolate(pressed.value, [0, 1], [0, 0.4]) : 0,
  }));
  
  const animatedShimmerStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: interpolate(shimmerPosition.value, [0, 1], [-150, 350]) },
    ],
    opacity: interpolate(shimmerPosition.value, [0, 0.5, 1], [0, 0.3, 0]),
  }));
  
  return (
    <Animated.View entering={FadeInDown.delay(delay).duration(400).springify()}>
      <AnimatedPressable
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handlePress}
        style={[styles.buttonContainer, animatedContainerStyle]}
      >
        {/* Glow effect on press */}
        {primary && (
          <Animated.View style={[styles.buttonGlow, animatedGlowStyle]} />
        )}
        
        <LinearGradient
          colors={primary 
            ? [theme.colors.accent.gold, theme.colors.accent.goldDark]
            : ['rgba(255,255,255,0.1)', 'rgba(255,255,255,0.05)']
          }
          style={styles.button}
        >
          {/* Shimmer effect for primary */}
          {primary && (
            <Animated.View style={[styles.shimmer, animatedShimmerStyle]}>
              <LinearGradient
                colors={['transparent', 'rgba(255,255,255,0.3)', 'transparent']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.shimmerGradient}
              />
            </Animated.View>
          )}
          
          <Text style={[styles.buttonText, primary && styles.buttonTextPrimary]}>
            {title}
          </Text>
        </LinearGradient>
      </AnimatedPressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 60,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: theme.colors.accent.gold,
    textShadowColor: 'rgba(201, 162, 39, 0.5)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 4,
  },
  subtitle: {
    fontSize: 16,
    color: theme.colors.text.secondary,
    marginTop: 8,
  },
  menu: {
    width: '100%',
    maxWidth: 300,
    gap: 16,
  },
  buttonContainer: {
    borderRadius: 8,
    overflow: 'hidden',
  },
  buttonGlow: {
    position: 'absolute',
    top: -10,
    left: -10,
    right: -10,
    bottom: -10,
    backgroundColor: theme.colors.accent.gold,
    borderRadius: 16,
    ...theme.shadows.glow,
  },
  button: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
    overflow: 'hidden',
  },
  shimmer: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    width: 100,
  },
  shimmerGradient: {
    flex: 1,
  },
  buttonText: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text.primary,
    textAlign: 'center',
  },
  buttonTextPrimary: {
    color: '#fff',
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  footer: {
    position: 'absolute',
    bottom: 40,
  },
  footerText: {
    color: theme.colors.text.tertiary,
    fontSize: 12,
  },
});
