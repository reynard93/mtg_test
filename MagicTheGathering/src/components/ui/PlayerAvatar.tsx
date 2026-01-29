import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  ViewStyle,
  TextStyle,
  ImageStyle,
  ImageSourcePropType,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withRepeat,
  withSequence,
  Easing,
  interpolateColor,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { theme } from './theme';

// =============================================================================
// TYPES
// =============================================================================

type AvatarSize = 'sm' | 'md' | 'lg' | 'xl';

interface PlayerAvatarProps {
  name: string;
  life: number;
  avatar?: ImageSourcePropType | string;
  isActive: boolean;
  size?: AvatarSize;
}

// =============================================================================
// CONSTANTS
// =============================================================================

const LOW_LIFE_THRESHOLD = 5;

// =============================================================================
// COMPONENT
// =============================================================================

export function PlayerAvatar({
  name,
  life,
  avatar,
  isActive,
  size = 'md',
}: PlayerAvatarProps): React.ReactElement {
  const glowOpacity = useSharedValue(0);
  const glowScale = useSharedValue(1);
  const lifeColorProgress = useSharedValue(life <= LOW_LIFE_THRESHOLD ? 1 : 0);
  
  // Damage/heal animation state
  const prevLife = useRef(life);
  const shakeX = useSharedValue(0);
  const healGlowOpacity = useSharedValue(0);
  const damageFlashOpacity = useSharedValue(0);
  const criticalPulse = useSharedValue(0);

  const sizeConfig = theme.componentSizes.avatar[size];

  // Active glow animation
  useEffect(() => {
    if (isActive) {
      glowOpacity.value = withRepeat(
        withSequence(
          withTiming(0.8, { duration: 1000, easing: Easing.inOut(Easing.ease) }),
          withTiming(0.4, { duration: 1000, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      );
      glowScale.value = withRepeat(
        withSequence(
          withTiming(1.15, { duration: 1000, easing: Easing.inOut(Easing.ease) }),
          withTiming(1.05, { duration: 1000, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      );
    } else {
      glowOpacity.value = withTiming(0, { duration: 300 });
      glowScale.value = withTiming(1, { duration: 300 });
    }
  }, [isActive, glowOpacity, glowScale]);

  // Life change detection - damage shake or heal glow
  useEffect(() => {
    const delta = life - prevLife.current;
    
    if (delta < 0) {
      // Damage taken - shake and flash red
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      
      // Shake animation
      shakeX.value = withSequence(
        withTiming(-6, { duration: 50 }),
        withTiming(6, { duration: 50 }),
        withTiming(-4, { duration: 50 }),
        withTiming(4, { duration: 50 }),
        withTiming(-2, { duration: 50 }),
        withTiming(0, { duration: 50 })
      );
      
      // Red flash
      damageFlashOpacity.value = 0.5;
      damageFlashOpacity.value = withTiming(0, { duration: 400 });
    } else if (delta > 0) {
      // Life gained - green glow
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      
      healGlowOpacity.value = 0.6;
      healGlowOpacity.value = withTiming(0, { duration: 600 });
    }
    
    prevLife.current = life;
  }, [life, shakeX, damageFlashOpacity, healGlowOpacity]);

  // Critical health warning pulse
  useEffect(() => {
    if (life <= LOW_LIFE_THRESHOLD && life > 0) {
      criticalPulse.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 500, easing: Easing.inOut(Easing.ease) }),
          withTiming(0, { duration: 500, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      );
    } else {
      criticalPulse.value = withTiming(0, { duration: 200 });
    }
  }, [life, criticalPulse]);

  useEffect(() => {
    lifeColorProgress.value = withTiming(
      life <= LOW_LIFE_THRESHOLD ? 1 : 0,
      { duration: 300 }
    );
  }, [life, lifeColorProgress]);

  const animatedGlowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
    transform: [{ scale: glowScale.value }],
  }));

  const animatedLifeStyle = useAnimatedStyle(() => {
    const color = interpolateColor(
      lifeColorProgress.value,
      [0, 1],
      [theme.colors.text.primary, theme.colors.semantic.dangerLight]
    );

    return { color };
  });
  
  // Shake animation for damage
  const animatedShakeStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shakeX.value }],
  }));
  
  // Heal glow effect
  const animatedHealGlowStyle = useAnimatedStyle(() => ({
    opacity: healGlowOpacity.value,
  }));
  
  // Damage flash effect
  const animatedDamageFlashStyle = useAnimatedStyle(() => ({
    opacity: damageFlashOpacity.value,
  }));
  
  // Critical health pulse
  const animatedCriticalStyle = useAnimatedStyle(() => ({
    opacity: criticalPulse.value * 0.6,
    transform: [{ scale: 1 + criticalPulse.value * 0.1 }],
  }));

  const avatarSource = typeof avatar === 'string' ? { uri: avatar } : avatar;

   return (
     <Animated.View 
       style={[styles.container, animatedShakeStyle]}
       accessible
       accessibilityRole="image"
       accessibilityLabel={`${name}'s avatar`}
       accessibilityHint={`Life total: ${life}${isActive ? ' - Active player' : ''}${life <= LOW_LIFE_THRESHOLD ? ' - Critical health' : ''}`}
       accessibilityLiveRegion="polite"
     >
      {/* Avatar container */}
      <View
        style={[
          styles.avatarContainer,
          {
            width: sizeConfig.size,
            height: sizeConfig.size,
            borderRadius: sizeConfig.size / 2,
          },
        ]}
      >
        {/* Critical health pulse ring */}
        <Animated.View
          style={[
            styles.criticalRing,
            {
              width: sizeConfig.size + 16,
              height: sizeConfig.size + 16,
              borderRadius: (sizeConfig.size + 16) / 2,
            },
            animatedCriticalStyle,
          ]}
        />
        
        {/* Active glow ring */}
        <Animated.View
          style={[
            styles.glowRing,
            {
              width: sizeConfig.size + 12,
              height: sizeConfig.size + 12,
              borderRadius: (sizeConfig.size + 12) / 2,
            },
            animatedGlowStyle,
          ]}
        />
        
        {/* Heal glow overlay */}
        <Animated.View
          style={[
            styles.healGlow,
            {
              width: sizeConfig.size + 8,
              height: sizeConfig.size + 8,
              borderRadius: (sizeConfig.size + 8) / 2,
            },
            animatedHealGlowStyle,
          ]}
        />
        
        {/* Damage flash overlay */}
        <Animated.View
          style={[
            styles.damageFlash,
            {
              width: sizeConfig.size,
              height: sizeConfig.size,
              borderRadius: sizeConfig.size / 2,
            },
            animatedDamageFlashStyle,
          ]}
        />

        {/* Outer border */}
        <View
          style={[
            styles.outerBorder,
            {
              width: sizeConfig.size + 4,
              height: sizeConfig.size + 4,
              borderRadius: (sizeConfig.size + 4) / 2,
            },
            isActive && styles.outerBorderActive,
          ]}
        />

        {/* Avatar image or placeholder */}
        <View
          style={[
            styles.avatarInner,
            {
              width: sizeConfig.size,
              height: sizeConfig.size,
              borderRadius: sizeConfig.size / 2,
            },
          ]}
        >
          <LinearGradient
            colors={['#3D3347', '#2D2636']}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={[
              styles.avatarBackground,
              { borderRadius: sizeConfig.size / 2 },
            ]}
          />

          {avatarSource ? (
            <Image
              source={avatarSource}
              style={[
                styles.avatarImage,
                {
                  width: sizeConfig.size - 4,
                  height: sizeConfig.size - 4,
                  borderRadius: (sizeConfig.size - 4) / 2,
                },
              ]}
            />
          ) : (
            <View style={styles.placeholderContainer}>
              <Text
                style={[
                  styles.placeholderText,
                  { fontSize: sizeConfig.size * 0.4 },
                ]}
              >
                {name.charAt(0).toUpperCase()}
              </Text>
            </View>
          )}

          {/* Inner highlight */}
          <View
            style={[
              styles.innerHighlight,
              {
                width: sizeConfig.size - 4,
                height: (sizeConfig.size - 4) / 2,
                borderTopLeftRadius: (sizeConfig.size - 4) / 2,
                borderTopRightRadius: (sizeConfig.size - 4) / 2,
              },
            ]}
          />
        </View>
      </View>

       {/* Player info */}
       <View 
         style={styles.infoContainer}
         accessible
         accessibilityLabel={`${name}, ${life} life`}
       >
        <Text
          style={[
            styles.nameText,
            isActive && styles.nameTextActive,
          ]}
          numberOfLines={1}
        >
          {name}
        </Text>
        <Animated.Text style={[styles.lifeText, animatedLifeStyle]}>
          {life}
        </Animated.Text>
      </View>
    </Animated.View>
  );
}

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  } as ViewStyle,
  avatarContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  } as ViewStyle,
  glowRing: {
    position: 'absolute',
    backgroundColor: theme.colors.accent.gold,
    ...theme.shadows.glow,
  } as ViewStyle,
  criticalRing: {
    position: 'absolute',
    backgroundColor: theme.colors.semantic.danger,
    ...theme.shadows.glowDanger,
  } as ViewStyle,
  healGlow: {
    position: 'absolute',
    backgroundColor: theme.colors.semantic.success,
  } as ViewStyle,
  damageFlash: {
    position: 'absolute',
    backgroundColor: theme.colors.semantic.danger,
    zIndex: 10,
  } as ViewStyle,
  outerBorder: {
    position: 'absolute',
    borderWidth: 2,
    borderColor: theme.colors.border.default,
    backgroundColor: 'transparent',
  } as ViewStyle,
  outerBorderActive: {
    borderColor: theme.colors.accent.gold,
  } as ViewStyle,
  avatarInner: {
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: theme.colors.border.subtle,
  } as ViewStyle,
  avatarBackground: {
    ...StyleSheet.absoluteFillObject,
  } as ViewStyle,
  avatarImage: {
    position: 'absolute',
  } as ImageStyle,
  placeholderContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  } as ViewStyle,
  placeholderText: {
    fontFamily: theme.typography.fontFamily.display,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.text.gold,
  } as TextStyle,
  innerHighlight: {
    position: 'absolute',
    top: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  } as ViewStyle,
  infoContainer: {
    alignItems: 'center',
    marginTop: theme.spacing[2],
  } as ViewStyle,
  nameText: {
    fontSize: theme.typography.fontSize.sm,
    fontWeight: theme.typography.fontWeight.medium,
    color: theme.colors.text.secondary,
    maxWidth: 80,
  } as TextStyle,
  nameTextActive: {
    color: theme.colors.text.gold,
    fontWeight: theme.typography.fontWeight.semibold,
  } as TextStyle,
  lifeText: {
    fontSize: theme.typography.fontSize.lg,
    fontWeight: theme.typography.fontWeight.bold,
    fontFamily: theme.typography.fontFamily.mono,
    color: theme.colors.text.primary,
    marginTop: theme.spacing[1],
  } as TextStyle,
});

export default PlayerAvatar;
