import React, { useEffect } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ViewStyle,
  TextStyle,
  Dimensions,
  Modal as RNModal,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { theme } from './theme';

// =============================================================================
// TYPES
// =============================================================================

interface ModalProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  showCloseButton?: boolean;
}

// =============================================================================
// CONSTANTS
// =============================================================================

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const MODAL_WIDTH = Math.min(SCREEN_WIDTH - 48, 400);

// =============================================================================
// COMPONENT
// =============================================================================

function ModalComponent({
  visible,
  onClose,
  title,
  children,
  showCloseButton = true,
}: ModalProps): React.ReactElement {
  const backdropOpacity = useSharedValue(0);
  const modalScale = useSharedValue(0.9);
  const modalOpacity = useSharedValue(0);
  const modalTranslateY = useSharedValue(20);

  useEffect(() => {
    if (visible) {
      backdropOpacity.value = withTiming(1, { duration: 200 });
      modalScale.value = withSpring(1, { damping: 15, stiffness: 300 });
      modalOpacity.value = withTiming(1, { duration: 200 });
      modalTranslateY.value = withSpring(0, { damping: 15, stiffness: 300 });
    } else {
      backdropOpacity.value = withTiming(0, { duration: 150 });
      modalScale.value = withTiming(0.9, { duration: 150 });
      modalOpacity.value = withTiming(0, { duration: 150 });
      modalTranslateY.value = withTiming(20, { duration: 150 });
    }
  }, [visible, backdropOpacity, modalScale, modalOpacity, modalTranslateY]);

  const handleClose = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onClose();
  };

  const animatedBackdropStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
  }));

  const animatedModalStyle = useAnimatedStyle(() => ({
    opacity: modalOpacity.value,
    transform: [
      { scale: modalScale.value },
      { translateY: modalTranslateY.value },
    ],
  }));

  return (
    <RNModal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={handleClose}
      statusBarTranslucent
    >
      <View style={styles.container}>
        {/* Backdrop */}
        <Animated.View style={[styles.backdrop, animatedBackdropStyle]}>
           <Pressable
             style={styles.backdropPressable}
             onPress={handleClose}
             testID="backdrop-pressable"
             accessible
             accessibilityRole="button"
             accessibilityLabel="Close modal"
             accessibilityHint="Double tap to close this dialog"
           />
        </Animated.View>

          {/* Modal content */}
          <Animated.View
            style={[styles.modalContainer, animatedModalStyle]}
            testID="modal-container"
            accessible
            accessibilityLabel={title || 'Modal dialog'}
            accessibilityLiveRegion="assertive"
          >
          {/* Background gradient */}
          <LinearGradient
            colors={['#2D2636', '#1A1520']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.background}
          />

          {/* Outer border */}
          <View style={styles.outerBorder} />

          {/* Inner border */}
          <View style={styles.innerBorder} />

          {/* Corner decorations */}
          <View style={[styles.cornerDecoration, styles.cornerTopLeft]}>
            <View style={styles.cornerLine} />
            <View style={[styles.cornerLine, styles.cornerLineVertical]} />
          </View>
          <View style={[styles.cornerDecoration, styles.cornerTopRight]}>
            <View style={styles.cornerLine} />
            <View style={[styles.cornerLine, styles.cornerLineVertical]} />
          </View>
          <View style={[styles.cornerDecoration, styles.cornerBottomLeft]}>
            <View style={styles.cornerLine} />
            <View style={[styles.cornerLine, styles.cornerLineVertical]} />
          </View>
          <View style={[styles.cornerDecoration, styles.cornerBottomRight]}>
            <View style={styles.cornerLine} />
            <View style={[styles.cornerLine, styles.cornerLineVertical]} />
          </View>

           {/* Header */}
           {(title || showCloseButton) && (
             <View style={styles.header}>
               {title && (
                 <Text
                   style={styles.title}
                   testID="modal-title"
                   accessible
                   accessibilityRole="header"
                 >
                   {title}
                 </Text>
               )}
               {showCloseButton && (
                 <Pressable
                   onPress={handleClose}
                   style={styles.closeButton}
                   hitSlop={8}
                   testID="close-button"
                   accessible
                   accessibilityRole="button"
                   accessibilityLabel="Close modal"
                 >
                   <Text style={styles.closeButtonText}>✕</Text>
                 </Pressable>
               )}
             </View>
           )}

           {/* Divider */}
           {title && (
             <View style={styles.dividerContainer}>
               <View style={styles.dividerLine} />
               <View style={styles.dividerGem} testID="divider-gem" />
               <View style={styles.dividerLine} />
             </View>
           )}

          {/* Content */}
          <View style={styles.content}>
            {children}
          </View>
        </Animated.View>
      </View>
    </RNModal>
  );
}

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  } as ViewStyle,
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
  } as ViewStyle,
  backdropPressable: {
    flex: 1,
  } as ViewStyle,
  modalContainer: {
    width: MODAL_WIDTH,
    maxHeight: SCREEN_HEIGHT * 0.8,
    borderRadius: theme.borderRadius.xl,
    overflow: 'hidden',
    ...theme.shadows.xl,
  } as ViewStyle,
  background: {
    ...StyleSheet.absoluteFillObject,
  } as ViewStyle,
  outerBorder: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: theme.borderRadius.xl,
    borderWidth: 2,
    borderColor: theme.colors.accent.gold,
  } as ViewStyle,
  innerBorder: {
    position: 'absolute',
    top: 4,
    left: 4,
    right: 4,
    bottom: 4,
    borderRadius: theme.borderRadius.xl - 4,
    borderWidth: 1,
    borderColor: 'rgba(201, 162, 39, 0.3)',
  } as ViewStyle,
  cornerDecoration: {
    position: 'absolute',
    width: 16,
    height: 16,
  } as ViewStyle,
  cornerTopLeft: {
    top: 8,
    left: 8,
  } as ViewStyle,
  cornerTopRight: {
    top: 8,
    right: 8,
    transform: [{ rotate: '90deg' }],
  } as ViewStyle,
  cornerBottomLeft: {
    bottom: 8,
    left: 8,
    transform: [{ rotate: '-90deg' }],
  } as ViewStyle,
  cornerBottomRight: {
    bottom: 8,
    right: 8,
    transform: [{ rotate: '180deg' }],
  } as ViewStyle,
  cornerLine: {
    position: 'absolute',
    width: 12,
    height: 2,
    backgroundColor: theme.colors.accent.gold,
    top: 0,
    left: 0,
  } as ViewStyle,
  cornerLineVertical: {
    width: 2,
    height: 12,
  } as ViewStyle,
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing[5],
    paddingTop: theme.spacing[5],
    paddingBottom: theme.spacing[3],
  } as ViewStyle,
  title: {
    flex: 1,
    fontSize: theme.typography.fontSize.xl,
    fontWeight: theme.typography.fontWeight.bold,
    fontFamily: theme.typography.fontFamily.display,
    color: theme.colors.text.gold,
    letterSpacing: theme.typography.letterSpacing.wide,
    textTransform: 'uppercase',
  } as TextStyle,
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: theme.spacing[3],
  } as ViewStyle,
  closeButtonText: {
    fontSize: theme.typography.fontSize.md,
    color: theme.colors.text.secondary,
    fontWeight: theme.typography.fontWeight.bold,
  } as TextStyle,
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.spacing[5],
    marginBottom: theme.spacing[3],
  } as ViewStyle,
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: theme.colors.border.goldMuted,
  } as ViewStyle,
  dividerGem: {
    width: 8,
    height: 8,
    backgroundColor: theme.colors.accent.gold,
    transform: [{ rotate: '45deg' }],
    marginHorizontal: theme.spacing[3],
  } as ViewStyle,
  content: {
    paddingHorizontal: theme.spacing[5],
    paddingBottom: theme.spacing[5],
  } as ViewStyle,
});

export const Modal = React.memo(ModalComponent);

export default Modal;
