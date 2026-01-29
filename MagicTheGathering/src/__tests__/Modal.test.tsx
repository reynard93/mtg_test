import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';
import '@testing-library/jest-native/extend-expect';
import { Text, View } from 'react-native';
import { Modal } from '../components/ui/Modal';

// Mock dependencies
jest.mock('react-native-reanimated', () => ({
  ...jest.requireActual('react-native-reanimated'),
  useSharedValue: jest.fn((initialValue) => ({
    value: initialValue,
  })),
  useAnimatedStyle: jest.fn((callback) => callback()),
  withTiming: jest.fn((targetValue) => targetValue),
  withSpring: jest.fn((targetValue) => targetValue),
}));

jest.mock('expo-linear-gradient', () => ({
  LinearGradient: ({ children, ...props }: any) => (
    <View {...props} testID="linear-gradient">
      {children}
    </View>
  ),
}));

jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(),
  ImpactFeedbackStyle: {
    Light: 'light',
  },
}));

// =============================================================================
// TEST SUITE
// =============================================================================

describe('Modal Component', () => {
  // =========================================================================
  // VISIBILITY TESTS
  // =========================================================================

  describe('Visibility', () => {
    it('should not render when visible is false', () => {
      const mockOnClose = jest.fn();
      const { queryByTestId } = render(
        <Modal visible={false} onClose={mockOnClose}>
          <Text>Modal Content</Text>
        </Modal>
      );

      // Modal should not be visible in the tree
      expect(queryByTestId('linear-gradient')).toBeNull();
    });

    it('should render when visible is true', () => {
      const mockOnClose = jest.fn();
      const { getByTestId } = render(
        <Modal visible={true} onClose={mockOnClose}>
          <Text>Modal Content</Text>
        </Modal>
      );

      // Modal should be visible
      expect(getByTestId('linear-gradient')).toBeTruthy();
    });

    it('should toggle visibility when visible prop changes', () => {
      const mockOnClose = jest.fn();
      const { rerender, queryByTestId } = render(
        <Modal visible={false} onClose={mockOnClose}>
          <Text>Modal Content</Text>
        </Modal>
      );

      expect(queryByTestId('linear-gradient')).toBeNull();

      rerender(
        <Modal visible={true} onClose={mockOnClose}>
          <Text>Modal Content</Text>
        </Modal>
      );

      expect(queryByTestId('linear-gradient')).toBeTruthy();
    });
  });

  // =========================================================================
  // CHILDREN RENDERING TESTS
  // =========================================================================

  describe('Children Rendering', () => {
    it('should render children content', () => {
      const mockOnClose = jest.fn();
      const { getByText } = render(
        <Modal visible={true} onClose={mockOnClose}>
          <Text>Test Child Content</Text>
        </Modal>
      );

      expect(getByText('Test Child Content')).toBeTruthy();
    });

    it('should render multiple children', () => {
      const mockOnClose = jest.fn();
      const { getByText } = render(
        <Modal visible={true} onClose={mockOnClose}>
          <Text>First Child</Text>
          <Text>Second Child</Text>
          <Text>Third Child</Text>
        </Modal>
      );

      expect(getByText('First Child')).toBeTruthy();
      expect(getByText('Second Child')).toBeTruthy();
      expect(getByText('Third Child')).toBeTruthy();
    });

    it('should render complex children with nested components', () => {
      const mockOnClose = jest.fn();
      const { getByText } = render(
        <Modal visible={true} onClose={mockOnClose}>
          <View>
            <Text>Nested Content</Text>
            <View>
              <Text>Deeply Nested</Text>
            </View>
          </View>
        </Modal>
      );

      expect(getByText('Nested Content')).toBeTruthy();
      expect(getByText('Deeply Nested')).toBeTruthy();
    });
  });

  // =========================================================================
  // TITLE RENDERING TESTS
  // =========================================================================

  describe('Title Rendering', () => {
    it('should render title when provided', () => {
      const mockOnClose = jest.fn();
      const { getByText } = render(
        <Modal visible={true} onClose={mockOnClose} title="Test Modal Title">
          <Text>Content</Text>
        </Modal>
      );

      expect(getByText('Test Modal Title')).toBeTruthy();
    });

    it('should not render title when not provided', () => {
      const mockOnClose = jest.fn();
      const { queryByTestId } = render(
        <Modal visible={true} onClose={mockOnClose}>
          <Text>Content</Text>
        </Modal>
      );

      // Should not have a title element
      expect(queryByTestId('modal-title')).toBeNull();
    });

    it('should render title with correct testID', () => {
      const mockOnClose = jest.fn();
      const { getByTestId } = render(
        <Modal visible={true} onClose={mockOnClose} title="Styled Title">
          <Text>Content</Text>
        </Modal>
      );

      const titleElement = getByTestId('modal-title');
      expect(titleElement).toBeTruthy();
    });

    it('should render divider when title is present', () => {
      const mockOnClose = jest.fn();
      const { getByTestId } = render(
        <Modal visible={true} onClose={mockOnClose} title="Title">
          <Text>Content</Text>
        </Modal>
      );

      // Divider should be rendered (check for divider gem decoration)
      const dividerGem = getByTestId('divider-gem');
      expect(dividerGem).toBeTruthy();
    });

    it('should not render divider when title is absent', () => {
      const mockOnClose = jest.fn();
      const { queryByTestId } = render(
        <Modal visible={true} onClose={mockOnClose}>
          <Text>Content</Text>
        </Modal>
      );

      expect(queryByTestId('divider-gem')).toBeNull();
    });
  });

  // =========================================================================
  // CLOSE BUTTON TESTS
  // =========================================================================

  describe('Close Button', () => {
    it('should render close button by default', () => {
      const mockOnClose = jest.fn();
      const { getByText } = render(
        <Modal visible={true} onClose={mockOnClose} title="Title">
          <Text>Content</Text>
        </Modal>
      );

      expect(getByText('✕')).toBeOnTheScreen();
    });

    it('should not render close button when showCloseButton is false', () => {
      const mockOnClose = jest.fn();
      const { queryByText } = render(
        <Modal
          visible={true}
          onClose={mockOnClose}
          title="Title"
          showCloseButton={false}
        >
          <Text>Content</Text>
        </Modal>
      );

      expect(queryByText('✕')).not.toBeOnTheScreen();
    });

    it('should call onClose when close button is pressed', () => {
      const mockOnClose = jest.fn();
      const { getByText } = render(
        <Modal visible={true} onClose={mockOnClose} title="Title">
          <Text>Content</Text>
        </Modal>
      );

      const closeButton = getByText('✕');
      fireEvent.press(closeButton);

      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });
  });

  // =========================================================================
  // BACKDROP PRESS TESTS
  // =========================================================================

  describe('Backdrop Press', () => {
    it('should call onClose when backdrop is pressed', () => {
      const mockOnClose = jest.fn();
      const { getByTestId } = render(
        <Modal visible={true} onClose={mockOnClose}>
          <Text>Content</Text>
        </Modal>
      );

      const backdrop = getByTestId('backdrop-pressable');
      fireEvent.press(backdrop);

      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });

    it('should trigger haptic feedback on backdrop press', () => {
      const mockOnClose = jest.fn();
      const Haptics = require('expo-haptics');
      Haptics.impactAsync.mockClear();

      const { getByTestId } = render(
        <Modal visible={true} onClose={mockOnClose}>
          <Text>Content</Text>
        </Modal>
      );

      const backdrop = getByTestId('backdrop-pressable');
      fireEvent.press(backdrop);

      expect(Haptics.impactAsync).toHaveBeenCalledWith(
        Haptics.ImpactFeedbackStyle.Light
      );
    });

    it('should trigger haptic feedback on close button press', () => {
      const mockOnClose = jest.fn();
      const Haptics = require('expo-haptics');
      Haptics.impactAsync.mockClear();

      const { getByText } = render(
        <Modal visible={true} onClose={mockOnClose} title="Title">
          <Text>Content</Text>
        </Modal>
      );

      const closeButton = getByText('✕');
      fireEvent.press(closeButton);

      expect(Haptics.impactAsync).toHaveBeenCalledWith(
        Haptics.ImpactFeedbackStyle.Light
      );
    });
  });

  // =========================================================================
  // ACCESSIBILITY TESTS
  // =========================================================================

  describe('Accessibility', () => {
    it('should have accessible dialog role', () => {
      const mockOnClose = jest.fn();
      const { getByTestId } = render(
        <Modal visible={true} onClose={mockOnClose} title="Accessible Modal">
          <Text>Content</Text>
        </Modal>
      );

      const modalContainer = getByTestId('modal-container');
      expect(modalContainer).toHaveAccessibilityRole('dialog');
    });

    it('should have accessible close button', () => {
      const mockOnClose = jest.fn();
      const { getByTestId } = render(
        <Modal visible={true} onClose={mockOnClose} title="Title">
          <Text>Content</Text>
        </Modal>
      );

      const closeButton = getByTestId('close-button');
      expect(closeButton).toHaveAccessibilityRole('button');
      expect(closeButton).toHaveAccessibilityLabel('Close modal');
    });

    it('should have accessible backdrop', () => {
      const mockOnClose = jest.fn();
      const { getByTestId } = render(
        <Modal visible={true} onClose={mockOnClose}>
          <Text>Content</Text>
        </Modal>
      );

      const backdrop = getByTestId('backdrop-pressable');
      expect(backdrop).toHaveAccessibilityRole('button');
    });

    it('should have accessible title', () => {
      const mockOnClose = jest.fn();
      const { getByTestId } = render(
        <Modal visible={true} onClose={mockOnClose} title="Modal Title">
          <Text>Content</Text>
        </Modal>
      );

      const title = getByTestId('modal-title');
      expect(title).toHaveAccessibilityRole('header');
    });
  });

  // =========================================================================
  // CALLBACK TESTS
  // =========================================================================

  describe('Callbacks', () => {
    it('should call onClose callback exactly once per interaction', () => {
      const mockOnClose = jest.fn();
      const { getByText } = render(
        <Modal visible={true} onClose={mockOnClose} title="Title">
          <Text>Content</Text>
        </Modal>
      );

      const closeButton = getByText('✕');
      fireEvent.press(closeButton);
      fireEvent.press(closeButton);

      expect(mockOnClose).toHaveBeenCalledTimes(2);
    });

    it('should not call onClose when modal is not visible', () => {
      const mockOnClose = jest.fn();
      const { queryByText } = render(
        <Modal visible={false} onClose={mockOnClose} title="Title">
          <Text>Content</Text>
        </Modal>
      );

      // Close button should not exist
      expect(queryByText('✕')).not.toBeOnTheScreen();
    });
  });

  // =========================================================================
  // INTEGRATION TESTS
  // =========================================================================

  describe('Integration', () => {
    it('should handle complete open/close lifecycle', () => {
      const mockOnClose = jest.fn();
      const { rerender, getByText, queryByTestId } = render(
        <Modal visible={false} onClose={mockOnClose}>
          <Text>Content</Text>
        </Modal>
      );

      // Modal should be hidden
      expect(queryByTestId('linear-gradient')).not.toBeOnTheScreen();

      // Open modal
      rerender(
        <Modal visible={true} onClose={mockOnClose}>
          <Text>Content</Text>
        </Modal>
      );

      expect(queryByTestId('linear-gradient')).toBeOnTheScreen();

      // Close via button
      const closeButton = getByText('✕');
      fireEvent.press(closeButton);

      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });

    it('should render with all features enabled', () => {
      const mockOnClose = jest.fn();
      const { getByText, getByTestId } = render(
        <Modal
          visible={true}
          onClose={mockOnClose}
          title="Complete Modal"
          showCloseButton={true}
        >
          <Text>Modal Content</Text>
        </Modal>
      );

      // Check all elements are present
      expect(getByText('Complete Modal')).toBeOnTheScreen();
      expect(getByText('✕')).toBeOnTheScreen();
      expect(getByText('Modal Content')).toBeOnTheScreen();
      expect(getByTestId('linear-gradient')).toBeOnTheScreen();
    });

    it('should handle rapid open/close cycles', () => {
      const mockOnClose = jest.fn();
      const { rerender } = render(
        <Modal visible={true} onClose={mockOnClose}>
          <Text>Content</Text>
        </Modal>
      );

      // Rapid toggle
      for (let i = 0; i < 5; i++) {
        rerender(
          <Modal visible={i % 2 === 0} onClose={mockOnClose}>
            <Text>Content</Text>
          </Modal>
        );
      }

      // Should handle without errors
      expect(mockOnClose).toHaveBeenCalledTimes(0);
    });
  });
});
