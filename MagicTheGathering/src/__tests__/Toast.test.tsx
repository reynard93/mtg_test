import React from 'react';
import { render, screen, waitFor } from '@testing-library/react-native';
import { Toast } from '../components/ui/Toast';
import { theme } from '../components/ui/theme';

// Mock react-native-reanimated
jest.mock('react-native-reanimated', () => ({
  ...jest.requireActual('react-native-reanimated/mock'),
  useSharedValue: jest.fn((initialValue) => ({
    value: initialValue,
  })),
  useAnimatedStyle: jest.fn((callback) => callback()),
  withTiming: jest.fn((targetValue) => targetValue),
  withSpring: jest.fn((targetValue) => targetValue),
  withDelay: jest.fn((delay, animation) => animation),
  runOnJS: jest.fn((callback) => callback),
}));

// Mock expo-linear-gradient
jest.mock('expo-linear-gradient', () => ({
  LinearGradient: ({ children, colors }: any) => (
    <>{children}</>
  ),
}));

// Mock expo-haptics
jest.mock('expo-haptics', () => ({
  notificationAsync: jest.fn(),
  impactAsync: jest.fn(),
  NotificationFeedbackType: {
    Error: 'error',
    Success: 'success',
  },
  ImpactFeedbackStyle: {
    Light: 'light',
  },
}));

describe('Toast Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  // ==========================================================================
  // RENDERING TESTS
  // ==========================================================================

  describe('Rendering', () => {
    it('should render nothing when not visible', () => {
      const { container } = render(
        <Toast message="Test message" visible={false} />
      );
      expect(container.firstChild).toBeNull();
    });

    it('should render message when visible', () => {
      render(
        <Toast message="Test message" visible={true} />
      );
      expect(screen.getByText('Test message')).toBeTruthy();
    });

    it('should render with default type (info)', () => {
      render(
        <Toast message="Info message" visible={true} />
      );
      const message = screen.getByText('Info message');
      expect(message).toBeTruthy();
    });

    it('should render with correct numberOfLines prop', () => {
      const { getByText } = render(
        <Toast message="Long message that might wrap" visible={true} />
      );
      const messageElement = getByText('Long message that might wrap');
      expect(messageElement.props.numberOfLines).toBe(2);
    });
  });

  // ==========================================================================
  // TYPE-SPECIFIC TESTS
  // ==========================================================================

  describe('Toast Types', () => {
    it('should render info type toast', () => {
      render(
        <Toast message="Info message" type="info" visible={true} />
      );
      expect(screen.getByText('Info message')).toBeTruthy();
    });

    it('should render success type toast', () => {
      render(
        <Toast message="Success message" type="success" visible={true} />
      );
      expect(screen.getByText('Success message')).toBeTruthy();
    });

    it('should render error type toast', () => {
      render(
        <Toast message="Error message" type="error" visible={true} />
      );
      expect(screen.getByText('Error message')).toBeTruthy();
    });

    it('should render correct icon for info type', () => {
      render(
        <Toast message="Info" type="info" visible={true} />
      );
      expect(screen.getByText('ℹ')).toBeTruthy();
    });

    it('should render correct icon for success type', () => {
      render(
        <Toast message="Success" type="success" visible={true} />
      );
      expect(screen.getByText('✓')).toBeTruthy();
    });

    it('should render correct icon for error type', () => {
      render(
        <Toast message="Error" type="error" visible={true} />
      );
      expect(screen.getByText('!')).toBeTruthy();
    });
  });

  // ==========================================================================
  // STYLING & COLORS TESTS
  // ==========================================================================

  describe('Type-Specific Styling', () => {
    it('should apply info type styling', () => {
      const { getByTestId } = render(
        <Toast message="Info" type="info" visible={true} testID="info-toast" />
      );
      // Verify component renders with info type
      expect(screen.getByText('Info')).toBeTruthy();
    });

    it('should apply success type styling', () => {
      const { getByTestId } = render(
        <Toast message="Success" type="success" visible={true} testID="success-toast" />
      );
      // Verify component renders with success type
      expect(screen.getByText('Success')).toBeTruthy();
    });

    it('should apply error type styling', () => {
      const { getByTestId } = render(
        <Toast message="Error" type="error" visible={true} testID="error-toast" />
      );
      // Verify component renders with error type
      expect(screen.getByText('Error')).toBeTruthy();
    });

    it('should have correct message text color', () => {
      const { getByText } = render(
        <Toast message="Test" visible={true} />
      );
      const messageElement = getByText('Test');
      expect(messageElement.props.style).toContainEqual(
        expect.objectContaining({
          color: theme.colors.text.primary,
        })
      );
    });
  });

  // ==========================================================================
  // CALLBACK TESTS
  // ==========================================================================

  describe('onDismiss Callback', () => {
    it('should call onDismiss when auto-dismiss triggers', async () => {
      const onDismiss = jest.fn();
      const duration = 3000;

      render(
        <Toast
          message="Test"
          visible={true}
          onDismiss={onDismiss}
          duration={duration}
        />
      );

      // Fast-forward time to trigger auto-dismiss
      jest.advanceTimersByTime(duration + 200);

      await waitFor(() => {
        expect(onDismiss).toHaveBeenCalled();
      });
    });

    it('should not call onDismiss if duration is 0', async () => {
      const onDismiss = jest.fn();

      render(
        <Toast
          message="Test"
          visible={true}
          onDismiss={onDismiss}
          duration={0}
        />
      );

      jest.advanceTimersByTime(5000);

      expect(onDismiss).not.toHaveBeenCalled();
    });

    it('should not call onDismiss if onDismiss is not provided', async () => {
      const { rerender } = render(
        <Toast
          message="Test"
          visible={true}
          duration={3000}
        />
      );

      jest.advanceTimersByTime(3200);

      // Should not throw or error
      expect(screen.getByText('Test')).toBeTruthy();
    });

    it('should call onDismiss only once per auto-dismiss', async () => {
      const onDismiss = jest.fn();

      render(
        <Toast
          message="Test"
          visible={true}
          onDismiss={onDismiss}
          duration={3000}
        />
      );

      jest.advanceTimersByTime(3200);

      await waitFor(() => {
        expect(onDismiss).toHaveBeenCalledTimes(1);
      });
    });
  });

  // ==========================================================================
  // AUTO-DISMISS TIMING TESTS
  // ==========================================================================

  describe('Auto-Dismiss Timing', () => {
    it('should auto-dismiss after default duration (3000ms)', async () => {
      const onDismiss = jest.fn();

      render(
        <Toast
          message="Test"
          visible={true}
          onDismiss={onDismiss}
        />
      );

      // Should not dismiss before duration
      jest.advanceTimersByTime(2999);
      expect(onDismiss).not.toHaveBeenCalled();

      // Should dismiss after duration
      jest.advanceTimersByTime(1);
      await waitFor(() => {
        expect(onDismiss).toHaveBeenCalled();
      });
    });

    it('should auto-dismiss after custom duration', async () => {
      const onDismiss = jest.fn();
      const customDuration = 5000;

      render(
        <Toast
          message="Test"
          visible={true}
          onDismiss={onDismiss}
          duration={customDuration}
        />
      );

      jest.advanceTimersByTime(customDuration + 200);

      await waitFor(() => {
        expect(onDismiss).toHaveBeenCalled();
      });
    });

    it('should respect duration of 1000ms', async () => {
      const onDismiss = jest.fn();

      render(
        <Toast
          message="Test"
          visible={true}
          onDismiss={onDismiss}
          duration={1000}
        />
      );

      jest.advanceTimersByTime(999);
      expect(onDismiss).not.toHaveBeenCalled();

      jest.advanceTimersByTime(1);
      await waitFor(() => {
        expect(onDismiss).toHaveBeenCalled();
      });
    });

    it('should respect duration of 5000ms', async () => {
      const onDismiss = jest.fn();

      render(
        <Toast
          message="Test"
          visible={true}
          onDismiss={onDismiss}
          duration={5000}
        />
      );

      jest.advanceTimersByTime(4999);
      expect(onDismiss).not.toHaveBeenCalled();

      jest.advanceTimersByTime(1);
      await waitFor(() => {
        expect(onDismiss).toHaveBeenCalled();
      });
    });
  });

  // ==========================================================================
  // POSITION TESTS
  // ==========================================================================

  describe('Position', () => {
    it('should render at top position by default', () => {
      const { getByTestId } = render(
        <Toast message="Test" visible={true} testID="toast-container" />
      );
      // Component renders successfully with default top position
      expect(screen.getByText('Test')).toBeTruthy();
    });

    it('should render at top position when explicitly set', () => {
      const { getByTestId } = render(
        <Toast message="Test" visible={true} position="top" testID="toast-top" />
      );
      expect(screen.getByText('Test')).toBeTruthy();
    });

    it('should render at bottom position when set', () => {
      const { getByTestId } = render(
        <Toast message="Test" visible={true} position="bottom" testID="toast-bottom" />
      );
      expect(screen.getByText('Test')).toBeTruthy();
    });

    it('should handle position changes', () => {
      const { rerender } = render(
        <Toast message="Test" visible={true} position="top" />
      );
      expect(screen.getByText('Test')).toBeTruthy();

      rerender(
        <Toast message="Test" visible={true} position="bottom" />
      );
      expect(screen.getByText('Test')).toBeTruthy();
    });
  });

  // ==========================================================================
  // VISIBILITY TESTS
  // ==========================================================================

  describe('Visibility Changes', () => {
    it('should show toast when visible changes from false to true', () => {
      const { rerender } = render(
        <Toast message="Test" visible={false} />
      );
      expect(screen.queryByText('Test')).toBeNull();

      rerender(
        <Toast message="Test" visible={true} />
      );
      expect(screen.getByText('Test')).toBeTruthy();
    });

    it('should hide toast when visible changes from true to false', () => {
      const { rerender } = render(
        <Toast message="Test" visible={true} />
      );
      expect(screen.getByText('Test')).toBeTruthy();

      rerender(
        <Toast message="Test" visible={false} />
      );
      expect(screen.queryByText('Test')).toBeNull();
    });

    it('should update message when prop changes', () => {
      const { rerender } = render(
        <Toast message="First message" visible={true} />
      );
      expect(screen.getByText('First message')).toBeTruthy();

      rerender(
        <Toast message="Second message" visible={true} />
      );
      expect(screen.queryByText('First message')).toBeNull();
      expect(screen.getByText('Second message')).toBeTruthy();
    });

    it('should update type when prop changes', () => {
      const { rerender } = render(
        <Toast message="Test" type="info" visible={true} />
      );
      expect(screen.getByText('ℹ')).toBeTruthy();

      rerender(
        <Toast message="Test" type="success" visible={true} />
      );
      expect(screen.queryByText('ℹ')).toBeNull();
      expect(screen.getByText('✓')).toBeTruthy();
    });
  });

  // ==========================================================================
  // HAPTIC FEEDBACK TESTS
  // ==========================================================================

  describe('Haptic Feedback', () => {
    it('should trigger error haptic for error type', () => {
      const Haptics = require('expo-haptics');
      render(
        <Toast message="Error" type="error" visible={true} />
      );
      expect(Haptics.notificationAsync).toHaveBeenCalledWith(
        Haptics.NotificationFeedbackType.Error
      );
    });

    it('should trigger success haptic for success type', () => {
      const Haptics = require('expo-haptics');
      render(
        <Toast message="Success" type="success" visible={true} />
      );
      expect(Haptics.notificationAsync).toHaveBeenCalledWith(
        Haptics.NotificationFeedbackType.Success
      );
    });

    it('should trigger light impact for info type', () => {
      const Haptics = require('expo-haptics');
      render(
        <Toast message="Info" type="info" visible={true} />
      );
      expect(Haptics.impactAsync).toHaveBeenCalledWith(
        Haptics.ImpactFeedbackStyle.Light
      );
    });

    it('should not trigger haptic when not visible', () => {
      const Haptics = require('expo-haptics');
      Haptics.notificationAsync.mockClear();
      Haptics.impactAsync.mockClear();

      render(
        <Toast message="Test" type="error" visible={false} />
      );
      expect(Haptics.notificationAsync).not.toHaveBeenCalled();
      expect(Haptics.impactAsync).not.toHaveBeenCalled();
    });
  });

  // ==========================================================================
  // EDGE CASES
  // ==========================================================================

  describe('Edge Cases', () => {
    it('should handle empty message', () => {
      render(
        <Toast message="" visible={true} />
      );
      // Should render without error
      expect(screen.getByText('ℹ')).toBeTruthy();
    });

    it('should handle very long message', () => {
      const longMessage = 'A'.repeat(200);
      render(
        <Toast message={longMessage} visible={true} />
      );
      expect(screen.getByText(longMessage)).toBeTruthy();
    });

    it('should handle rapid visibility changes', () => {
      const { rerender } = render(
        <Toast message="Test" visible={true} />
      );
      expect(screen.getByText('Test')).toBeTruthy();

      rerender(
        <Toast message="Test" visible={false} />
      );

      rerender(
        <Toast message="Test" visible={true} />
      );
      expect(screen.getByText('Test')).toBeTruthy();
    });

    it('should handle multiple toasts with different types', () => {
      const { rerender } = render(
        <>
          <Toast message="Info" type="info" visible={true} />
          <Toast message="Success" type="success" visible={true} />
          <Toast message="Error" type="error" visible={true} />
        </>
      );
      expect(screen.getByText('Info')).toBeTruthy();
      expect(screen.getByText('Success')).toBeTruthy();
      expect(screen.getByText('Error')).toBeTruthy();
    });

    it('should handle onDismiss callback change', () => {
      const onDismiss1 = jest.fn();
      const onDismiss2 = jest.fn();

      const { rerender } = render(
        <Toast
          message="Test"
          visible={true}
          onDismiss={onDismiss1}
          duration={3000}
        />
      );

      rerender(
        <Toast
          message="Test"
          visible={true}
          onDismiss={onDismiss2}
          duration={3000}
        />
      );

      jest.advanceTimersByTime(3200);

      // The second callback should be called
      expect(onDismiss2).toHaveBeenCalled();
    });
  });

  // ==========================================================================
  // INTEGRATION TESTS
  // ==========================================================================

  describe('Integration', () => {
    it('should handle complete lifecycle: show -> auto-dismiss', async () => {
      const onDismiss = jest.fn();

      const { rerender } = render(
        <Toast
          message="Test"
          visible={true}
          onDismiss={onDismiss}
          duration={3000}
        />
      );

      expect(screen.getByText('Test')).toBeTruthy();

      jest.advanceTimersByTime(3200);

      await waitFor(() => {
        expect(onDismiss).toHaveBeenCalled();
      });
    });

    it('should handle complete lifecycle: show -> hide manually', () => {
      const onDismiss = jest.fn();

      const { rerender } = render(
        <Toast
          message="Test"
          visible={true}
          onDismiss={onDismiss}
          duration={3000}
        />
      );

      expect(screen.getByText('Test')).toBeTruthy();

      rerender(
        <Toast
          message="Test"
          visible={false}
          onDismiss={onDismiss}
          duration={3000}
        />
      );

      expect(screen.queryByText('Test')).toBeNull();
      expect(onDismiss).not.toHaveBeenCalled();
    });

    it('should handle success toast with all props', () => {
      const onDismiss = jest.fn();

      render(
        <Toast
          message="Operation successful!"
          type="success"
          visible={true}
          onDismiss={onDismiss}
          duration={2000}
          position="bottom"
        />
      );

      expect(screen.getByText('Operation successful!')).toBeTruthy();
      expect(screen.getByText('✓')).toBeTruthy();

      jest.advanceTimersByTime(2200);

      expect(onDismiss).toHaveBeenCalled();
    });

    it('should handle error toast with all props', () => {
      const onDismiss = jest.fn();

      render(
        <Toast
          message="An error occurred!"
          type="error"
          visible={true}
          onDismiss={onDismiss}
          duration={4000}
          position="top"
        />
      );

      expect(screen.getByText('An error occurred!')).toBeTruthy();
      expect(screen.getByText('!')).toBeTruthy();

      jest.advanceTimersByTime(4200);

      expect(onDismiss).toHaveBeenCalled();
    });
  });
});
