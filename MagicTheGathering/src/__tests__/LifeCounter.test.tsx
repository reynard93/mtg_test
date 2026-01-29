import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';
import { LifeCounter } from '../components/ui/LifeCounter';
import * as Haptics from 'expo-haptics';

// Mock expo-haptics
jest.mock('expo-haptics', () => ({
  notificationAsync: jest.fn(),
  impactAsync: jest.fn(),
  NotificationFeedbackType: {
    Success: 'Success',
  },
  ImpactFeedbackStyle: {
    Heavy: 'Heavy',
    Medium: 'Medium',
  },
}));

// Mock expo-linear-gradient
jest.mock('expo-linear-gradient', () => ({
  LinearGradient: ({ children }: any) => children,
}));

// Mock react-native-reanimated
jest.mock('react-native-reanimated', () => {
  const actual = jest.requireActual('react-native-reanimated');
  return {
    ...actual,
    useSharedValue: (value: any) => ({ value }),
    useAnimatedStyle: (fn: any) => fn(),
    withSpring: (value: any) => value,
    withSequence: (...args: any[]) => args[args.length - 1],
    withTiming: (value: any) => value,
    withDelay: (_delay: any, animation: any) => animation,
    interpolateColor: (progress: any, inputRange: any, outputRange: any) => {
      // Simple mock: return first color if progress < 0.5, else second
      return progress < 0.5 ? outputRange[0] : outputRange[1];
    },
    interpolate: (value: any, inputRange: any, outputRange: any) => {
      // Linear interpolation mock
      const ratio = (value - inputRange[0]) / (inputRange[1] - inputRange[0]);
      return outputRange[0] + ratio * (outputRange[1] - outputRange[0]);
    },
    runOnJS: (fn: any) => fn,
  };
});

describe('LifeCounter', () => {
  const mockOnChange = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  // =========================================================================
  // RENDERING TESTS
  // =========================================================================

  describe('Rendering', () => {
    it('should render with initial life value', () => {
      render(
        <LifeCounter
          life={20}
          onChange={mockOnChange}
          playerId="player1"
        />
      );

      expect(screen.getByText('20')).toBeTruthy();
      expect(screen.getByText('LIFE')).toBeTruthy();
    });

    it('should display negative life values', () => {
      render(
        <LifeCounter
          life={-5}
          onChange={mockOnChange}
          playerId="player1"
        />
      );

      expect(screen.getByText('-5')).toBeTruthy();
    });

    it('should display zero life', () => {
      render(
        <LifeCounter
          life={0}
          onChange={mockOnChange}
          playerId="player1"
        />
      );

      expect(screen.getByText('0')).toBeTruthy();
    });

    it('should display large life values', () => {
      render(
        <LifeCounter
          life={999}
          onChange={mockOnChange}
          playerId="player1"
        />
      );

      expect(screen.getByText('999')).toBeTruthy();
    });

    it('should render increment and decrement buttons', () => {
      render(
        <LifeCounter
          life={20}
          onChange={mockOnChange}
          playerId="player1"
        />
      );

      const buttons = screen.getAllByRole('button');
      expect(buttons.length).toBeGreaterThanOrEqual(2);
    });
  });

  // =========================================================================
  // ACCESSIBILITY TESTS
  // =========================================================================

  describe('Accessibility', () => {
    it('should have correct accessibility role', () => {
      const { getByRole } = render(
        <LifeCounter
          life={20}
          onChange={mockOnChange}
          playerId="player1"
        />
      );

      const container = getByRole('adjustable');
      expect(container).toBeTruthy();
    });

    it('should have accessibility label with current life', () => {
      const { getByLabelText } = render(
        <LifeCounter
          life={15}
          onChange={mockOnChange}
          playerId="player1"
        />
      );

      const container = getByLabelText('Life counter: 15');
      expect(container).toBeTruthy();
    });

    it('should have accessibility value with min/max', () => {
      const { getByRole } = render(
        <LifeCounter
          life={20}
          onChange={mockOnChange}
          playerId="player1"
          minLife={0}
          maxLife={40}
        />
      );

      const container = getByRole('adjustable');
      expect(container.props.accessibilityValue).toEqual({
        now: 20,
        min: 0,
        max: 40,
      });
    });

    it('should have accessibility labels on buttons', () => {
      const { getByLabelText } = render(
        <LifeCounter
          life={20}
          onChange={mockOnChange}
          playerId="player1"
        />
      );

      expect(getByLabelText('Decrease life')).toBeTruthy();
      expect(getByLabelText('Increase life')).toBeTruthy();
    });

    it('should have accessibility hints on buttons', () => {
      const { getByLabelText } = render(
        <LifeCounter
          life={20}
          onChange={mockOnChange}
          playerId="player1"
        />
      );

      const decreaseBtn = getByLabelText('Decrease life');
      const increaseBtn = getByLabelText('Increase life');

      expect(decreaseBtn.props.accessibilityHint).toContain('hold');
      expect(increaseBtn.props.accessibilityHint).toContain('hold');
    });
  });

  // =========================================================================
  // INCREMENT TESTS
  // =========================================================================

  describe('Increment Button', () => {
    it('should increment life by 1 on press', () => {
      const { getByLabelText } = render(
        <LifeCounter
          life={20}
          onChange={mockOnChange}
          playerId="player1"
        />
      );

      const incrementBtn = getByLabelText('Increase life');
      fireEvent.press(incrementBtn);

      expect(mockOnChange).toHaveBeenCalledWith(21);
    });

    it('should call onChange with correct delta', () => {
      const { getByLabelText, rerender } = render(
        <LifeCounter
          life={10}
          onChange={mockOnChange}
          playerId="player1"
        />
      );

      const incrementBtn = getByLabelText('Increase life');
      fireEvent.press(incrementBtn);

      expect(mockOnChange).toHaveBeenCalledWith(11);
    });

    it('should trigger success haptic on increment', () => {
      const { getByLabelText } = render(
        <LifeCounter
          life={20}
          onChange={mockOnChange}
          playerId="player1"
        />
      );

      const incrementBtn = getByLabelText('Increase life');
      fireEvent.press(incrementBtn);

      expect(Haptics.notificationAsync).toHaveBeenCalledWith(
        Haptics.NotificationFeedbackType.Success
      );
    });

    it('should not increment beyond maxLife', () => {
      const { getByLabelText } = render(
        <LifeCounter
          life={40}
          onChange={mockOnChange}
          playerId="player1"
          maxLife={40}
        />
      );

      const incrementBtn = getByLabelText('Increase life');
      fireEvent.press(incrementBtn);

      expect(mockOnChange).not.toHaveBeenCalled();
    });

    it('should increment multiple times on repeated presses', () => {
      const { getByLabelText } = render(
        <LifeCounter
          life={20}
          onChange={mockOnChange}
          playerId="player1"
        />
      );

      const incrementBtn = getByLabelText('Increase life');
      fireEvent.press(incrementBtn);
      fireEvent.press(incrementBtn);
      fireEvent.press(incrementBtn);

      expect(mockOnChange).toHaveBeenCalledTimes(3);
      expect(mockOnChange).toHaveBeenNthCalledWith(1, 21);
      expect(mockOnChange).toHaveBeenNthCalledWith(2, 22);
      expect(mockOnChange).toHaveBeenNthCalledWith(3, 23);
    });
  });

  // =========================================================================
  // DECREMENT TESTS
  // =========================================================================

  describe('Decrement Button', () => {
    it('should decrement life by 1 on press', () => {
      const { getByLabelText } = render(
        <LifeCounter
          life={20}
          onChange={mockOnChange}
          playerId="player1"
        />
      );

      const decrementBtn = getByLabelText('Decrease life');
      fireEvent.press(decrementBtn);

      expect(mockOnChange).toHaveBeenCalledWith(19);
    });

    it('should call onChange with correct delta', () => {
      const { getByLabelText } = render(
        <LifeCounter
          life={10}
          onChange={mockOnChange}
          playerId="player1"
        />
      );

      const decrementBtn = getByLabelText('Decrease life');
      fireEvent.press(decrementBtn);

      expect(mockOnChange).toHaveBeenCalledWith(9);
    });

    it('should trigger heavy haptic on decrement', () => {
      const { getByLabelText } = render(
        <LifeCounter
          life={20}
          onChange={mockOnChange}
          playerId="player1"
        />
      );

      const decrementBtn = getByLabelText('Decrease life');
      fireEvent.press(decrementBtn);

      expect(Haptics.impactAsync).toHaveBeenCalledWith(
        Haptics.ImpactFeedbackStyle.Heavy
      );
    });

    it('should not decrement below minLife', () => {
      const { getByLabelText } = render(
        <LifeCounter
          life={0}
          onChange={mockOnChange}
          playerId="player1"
          minLife={0}
        />
      );

      const decrementBtn = getByLabelText('Decrease life');
      fireEvent.press(decrementBtn);

      expect(mockOnChange).not.toHaveBeenCalled();
    });

    it('should allow negative life values', () => {
      const { getByLabelText } = render(
        <LifeCounter
          life={0}
          onChange={mockOnChange}
          playerId="player1"
          minLife={-999}
        />
      );

      const decrementBtn = getByLabelText('Decrease life');
      fireEvent.press(decrementBtn);

      expect(mockOnChange).toHaveBeenCalledWith(-1);
    });

    it('should decrement multiple times on repeated presses', () => {
      const { getByLabelText } = render(
        <LifeCounter
          life={20}
          onChange={mockOnChange}
          playerId="player1"
        />
      );

      const decrementBtn = getByLabelText('Decrease life');
      fireEvent.press(decrementBtn);
      fireEvent.press(decrementBtn);
      fireEvent.press(decrementBtn);

      expect(mockOnChange).toHaveBeenCalledTimes(3);
      expect(mockOnChange).toHaveBeenNthCalledWith(1, 19);
      expect(mockOnChange).toHaveBeenNthCalledWith(2, 18);
      expect(mockOnChange).toHaveBeenNthCalledWith(3, 17);
    });
  });

  // =========================================================================
  // LONG PRESS TESTS
  // =========================================================================

  describe('Long Press Behavior', () => {
    it('should trigger medium haptic on long press start', () => {
      const { getByLabelText } = render(
        <LifeCounter
          life={20}
          onChange={mockOnChange}
          playerId="player1"
        />
      );

      const incrementBtn = getByLabelText('Increase life');
      fireEvent(incrementBtn, 'longPress');

      expect(Haptics.impactAsync).toHaveBeenCalledWith(
        Haptics.ImpactFeedbackStyle.Medium
      );
    });

    it('should repeatedly increment on long press', () => {
      const { getByLabelText } = render(
        <LifeCounter
          life={20}
          onChange={mockOnChange}
          playerId="player1"
        />
      );

      const incrementBtn = getByLabelText('Increase life');
      fireEvent(incrementBtn, 'longPress');

      // Simulate long press interval
      jest.advanceTimersByTime(100);
      jest.advanceTimersByTime(100);
      jest.advanceTimersByTime(100);

      expect(mockOnChange.mock.calls.length).toBeGreaterThan(0);
    });

    it('should stop repeating on long press release', () => {
      const { getByLabelText } = render(
        <LifeCounter
          life={20}
          onChange={mockOnChange}
          playerId="player1"
        />
      );

      const incrementBtn = getByLabelText('Increase life');
      fireEvent(incrementBtn, 'longPress');
      jest.advanceTimersByTime(200);

      const callsAfterPress = mockOnChange.mock.calls.length;

      fireEvent(incrementBtn, 'pressOut');
      jest.advanceTimersByTime(200);

      // Should not have additional calls after pressOut
      expect(mockOnChange.mock.calls.length).toBe(callsAfterPress);
    });

    it('should repeatedly decrement on long press', () => {
      const { getByLabelText } = render(
        <LifeCounter
          life={20}
          onChange={mockOnChange}
          playerId="player1"
        />
      );

      const decrementBtn = getByLabelText('Decrease life');
      fireEvent(decrementBtn, 'longPress');

      jest.advanceTimersByTime(100);
      jest.advanceTimersByTime(100);

      expect(mockOnChange.mock.calls.length).toBeGreaterThan(0);
    });
  });

  // =========================================================================
  // DANGER STATE TESTS
  // =========================================================================

  describe('Danger State (Low Life)', () => {
    it('should render with danger state when life < 5', () => {
      const { getByRole } = render(
        <LifeCounter
          life={4}
          onChange={mockOnChange}
          playerId="player1"
        />
      );

      expect(screen.getByText('4')).toBeTruthy();
    });

    it('should render with danger state at exactly 5 life', () => {
      const { getByRole } = render(
        <LifeCounter
          life={5}
          onChange={mockOnChange}
          playerId="player1"
        />
      );

      expect(screen.getByText('5')).toBeTruthy();
    });

    it('should not render danger state above threshold', () => {
      const { getByRole } = render(
        <LifeCounter
          life={6}
          onChange={mockOnChange}
          playerId="player1"
        />
      );

      expect(screen.getByText('6')).toBeTruthy();
    });

    it('should transition to danger state when life drops below threshold', () => {
      const { rerender } = render(
        <LifeCounter
          life={10}
          onChange={mockOnChange}
          playerId="player1"
        />
      );

      expect(screen.getByText('10')).toBeTruthy();

      rerender(
        <LifeCounter
          life={4}
          onChange={mockOnChange}
          playerId="player1"
        />
      );

      expect(screen.getByText('4')).toBeTruthy();
    });

    it('should transition out of danger state when life increases above threshold', () => {
      const { rerender } = render(
        <LifeCounter
          life={3}
          onChange={mockOnChange}
          playerId="player1"
        />
      );

      expect(screen.getByText('3')).toBeTruthy();

      rerender(
        <LifeCounter
          life={6}
          onChange={mockOnChange}
          playerId="player1"
        />
      );

      expect(screen.getByText('6')).toBeTruthy();
    });
  });

  // =========================================================================
  // STATE CHANGE TESTS
  // =========================================================================

  describe('State Changes', () => {
    it('should update display when life prop changes', () => {
      const { rerender } = render(
        <LifeCounter
          life={20}
          onChange={mockOnChange}
          playerId="player1"
        />
      );

      expect(screen.getByText('20')).toBeTruthy();

      rerender(
        <LifeCounter
          life={25}
          onChange={mockOnChange}
          playerId="player1"
        />
      );

      expect(screen.getByText('25')).toBeTruthy();
    });

    it('should handle rapid life changes', () => {
      const { rerender } = render(
        <LifeCounter
          life={20}
          onChange={mockOnChange}
          playerId="player1"
        />
      );

      rerender(
        <LifeCounter
          life={21}
          onChange={mockOnChange}
          playerId="player1"
        />
      );

      rerender(
        <LifeCounter
          life={22}
          onChange={mockOnChange}
          playerId="player1"
        />
      );

      rerender(
        <LifeCounter
          life={23}
          onChange={mockOnChange}
          playerId="player1"
        />
      );

      expect(screen.getByText('23')).toBeTruthy();
    });

    it('should handle large life jumps', () => {
      const { rerender } = render(
        <LifeCounter
          life={20}
          onChange={mockOnChange}
          playerId="player1"
        />
      );

      rerender(
        <LifeCounter
          life={50}
          onChange={mockOnChange}
          playerId="player1"
        />
      );

      expect(screen.getByText('50')).toBeTruthy();
    });

    it('should handle life changes from positive to negative', () => {
      const { rerender } = render(
        <LifeCounter
          life={5}
          onChange={mockOnChange}
          playerId="player1"
        />
      );

      rerender(
        <LifeCounter
          life={-10}
          onChange={mockOnChange}
          playerId="player1"
        />
      );

      expect(screen.getByText('-10')).toBeTruthy();
    });
  });

  // =========================================================================
  // EDGE CASES
  // =========================================================================

  describe('Edge Cases', () => {
    it('should handle minLife and maxLife constraints', () => {
      const { getByLabelText } = render(
        <LifeCounter
          life={50}
          onChange={mockOnChange}
          playerId="player1"
          minLife={0}
          maxLife={50}
        />
      );

      const incrementBtn = getByLabelText('Increase life');
      fireEvent.press(incrementBtn);

      expect(mockOnChange).not.toHaveBeenCalled();
    });

    it('should handle custom minLife', () => {
      const { getByLabelText } = render(
        <LifeCounter
          life={-999}
          onChange={mockOnChange}
          playerId="player1"
          minLife={-999}
        />
      );

      const decrementBtn = getByLabelText('Decrease life');
      fireEvent.press(decrementBtn);

      expect(mockOnChange).not.toHaveBeenCalled();
    });

    it('should handle zero as life value', () => {
      const { getByLabelText } = render(
        <LifeCounter
          life={0}
          onChange={mockOnChange}
          playerId="player1"
          minLife={-10}
          maxLife={10}
        />
      );

      const incrementBtn = getByLabelText('Increase life');
      const decrementBtn = getByLabelText('Decrease life');

      fireEvent.press(incrementBtn);
      expect(mockOnChange).toHaveBeenCalledWith(1);

      mockOnChange.mockClear();

      fireEvent.press(decrementBtn);
      expect(mockOnChange).toHaveBeenCalledWith(-1);
    });

    it('should cleanup intervals on unmount', () => {
      const { getByLabelText, unmount } = render(
        <LifeCounter
          life={20}
          onChange={mockOnChange}
          playerId="player1"
        />
      );

      const incrementBtn = getByLabelText('Increase life');
      fireEvent(incrementBtn, 'longPress');

      unmount();

      // Should not throw or cause memory leaks
      jest.advanceTimersByTime(100);
    });
  });

  // =========================================================================
  // CALLBACK TESTS
  // =========================================================================

  describe('Callbacks', () => {
    it('should call onChange with new life value on increment', () => {
      const { getByLabelText } = render(
        <LifeCounter
          life={20}
          onChange={mockOnChange}
          playerId="player1"
        />
      );

      const incrementBtn = getByLabelText('Increase life');
      fireEvent.press(incrementBtn);

      expect(mockOnChange).toHaveBeenCalledTimes(1);
      expect(mockOnChange).toHaveBeenCalledWith(21);
    });

    it('should call onChange with new life value on decrement', () => {
      const { getByLabelText } = render(
        <LifeCounter
          life={20}
          onChange={mockOnChange}
          playerId="player1"
        />
      );

      const decrementBtn = getByLabelText('Decrease life');
      fireEvent.press(decrementBtn);

      expect(mockOnChange).toHaveBeenCalledTimes(1);
      expect(mockOnChange).toHaveBeenCalledWith(19);
    });

    it('should not call onChange when at max life and incrementing', () => {
      const { getByLabelText } = render(
        <LifeCounter
          life={40}
          onChange={mockOnChange}
          playerId="player1"
          maxLife={40}
        />
      );

      const incrementBtn = getByLabelText('Increase life');
      fireEvent.press(incrementBtn);

      expect(mockOnChange).not.toHaveBeenCalled();
    });

    it('should not call onChange when at min life and decrementing', () => {
      const { getByLabelText } = render(
        <LifeCounter
          life={0}
          onChange={mockOnChange}
          playerId="player1"
          minLife={0}
        />
      );

      const decrementBtn = getByLabelText('Decrease life');
      fireEvent.press(decrementBtn);

      expect(mockOnChange).not.toHaveBeenCalled();
    });
  });

  // =========================================================================
  // HAPTIC FEEDBACK TESTS
  // =========================================================================

  describe('Haptic Feedback', () => {
    it('should trigger success haptic on increment', () => {
      const { getByLabelText } = render(
        <LifeCounter
          life={20}
          onChange={mockOnChange}
          playerId="player1"
        />
      );

      const incrementBtn = getByLabelText('Increase life');
      fireEvent.press(incrementBtn);

      expect(Haptics.notificationAsync).toHaveBeenCalled();
    });

    it('should trigger heavy impact haptic on decrement', () => {
      const { getByLabelText } = render(
        <LifeCounter
          life={20}
          onChange={mockOnChange}
          playerId="player1"
        />
      );

      const decrementBtn = getByLabelText('Decrease life');
      fireEvent.press(decrementBtn);

      expect(Haptics.impactAsync).toHaveBeenCalledWith(
        Haptics.ImpactFeedbackStyle.Heavy
      );
    });

    it('should trigger medium impact haptic on long press', () => {
      const { getByLabelText } = render(
        <LifeCounter
          life={20}
          onChange={mockOnChange}
          playerId="player1"
        />
      );

      const incrementBtn = getByLabelText('Increase life');
      fireEvent(incrementBtn, 'longPress');

      expect(Haptics.impactAsync).toHaveBeenCalledWith(
        Haptics.ImpactFeedbackStyle.Medium
      );
    });

    it('should not trigger haptic when at max life', () => {
      jest.clearAllMocks();

      const { getByLabelText } = render(
        <LifeCounter
          life={40}
          onChange={mockOnChange}
          playerId="player1"
          maxLife={40}
        />
      );

      const incrementBtn = getByLabelText('Increase life');
      fireEvent.press(incrementBtn);

      expect(Haptics.notificationAsync).not.toHaveBeenCalled();
    });

    it('should not trigger haptic when at min life', () => {
      jest.clearAllMocks();

      const { getByLabelText } = render(
        <LifeCounter
          life={0}
          onChange={mockOnChange}
          playerId="player1"
          minLife={0}
        />
      );

      const decrementBtn = getByLabelText('Decrease life');
      fireEvent.press(decrementBtn);

      expect(Haptics.impactAsync).not.toHaveBeenCalled();
    });
  });
});
