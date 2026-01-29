import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { Button } from '../components/ui/Button';

// Mock react-native-reanimated with preset
jest.mock('react-native-reanimated', () => {
  const Reanimated = require('react-native-reanimated/mock');
  Reanimated.default.createAnimatedComponent = (Component: any) => Component;
  return Reanimated;
});

// Mock expo-haptics
jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(),
  ImpactFeedbackStyle: {
    Light: 0,
    Medium: 1,
    Heavy: 2,
  },
}));

// Mock expo-linear-gradient
jest.mock('expo-linear-gradient', () => ({
  LinearGradient: ({ children }: any) => children,
}));

describe('Button Component', () => {
  // =============================================================================
  // RENDERING TESTS
  // =============================================================================

  describe('Rendering', () => {
    it('should render with text children', () => {
      render(<Button>Click Me</Button>);
      expect(screen.getByText('Click Me')).toBeTruthy();
    });

    it('should render with accessibility role', () => {
      const { getByRole } = render(<Button>Test Button</Button>);
      const button = getByRole('button');
      expect(button).toBeTruthy();
    });

    it('should render with custom accessibility label', () => {
      const { getByLabelText } = render(
        <Button accessibilityLabel="Custom Label">Button</Button>
      );
      expect(getByLabelText('Custom Label')).toBeTruthy();
    });

    it('should render with accessibility hint', () => {
      const { getByA11yHint } = render(
        <Button accessibilityHint="Performs an action">Button</Button>
      );
      expect(getByA11yHint('Performs an action')).toBeTruthy();
    });

    it('should use text children as accessibility label when no label provided', () => {
      const { getByLabelText } = render(<Button>Text Label</Button>);
      expect(getByLabelText('Text Label')).toBeTruthy();
    });
  });

  // =============================================================================
  // VARIANT TESTS
  // =============================================================================

  describe('Variants', () => {
    it('should render primary variant by default', () => {
      const { getByRole } = render(<Button>Primary</Button>);
      const button = getByRole('button');
      expect(button).toBeTruthy();
    });

    it('should render primary variant explicitly', () => {
      const { getByRole } = render(<Button variant="primary">Primary</Button>);
      const button = getByRole('button');
      expect(button).toBeTruthy();
    });

    it('should render secondary variant', () => {
      const { getByRole } = render(<Button variant="secondary">Secondary</Button>);
      const button = getByRole('button');
      expect(button).toBeTruthy();
    });

    it('should render danger variant', () => {
      const { getByRole } = render(<Button variant="danger">Delete</Button>);
      const button = getByRole('button');
      expect(button).toBeTruthy();
    });

    it('should render all variants with correct text', () => {
      const { getByText } = render(
        <>
          <Button variant="primary">Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="danger">Danger</Button>
        </>
      );
      expect(getByText('Primary')).toBeTruthy();
      expect(getByText('Secondary')).toBeTruthy();
      expect(getByText('Danger')).toBeTruthy();
    });
  });

  // =============================================================================
  // SIZE TESTS
  // =============================================================================

  describe('Sizes', () => {
    it('should render small size', () => {
      const { getByRole } = render(<Button size="sm">Small</Button>);
      const button = getByRole('button');
      expect(button).toBeTruthy();
    });

    it('should render medium size by default', () => {
      const { getByRole } = render(<Button>Medium</Button>);
      const button = getByRole('button');
      expect(button).toBeTruthy();
    });

    it('should render medium size explicitly', () => {
      const { getByRole } = render(<Button size="md">Medium</Button>);
      const button = getByRole('button');
      expect(button).toBeTruthy();
    });

    it('should render large size', () => {
      const { getByRole } = render(<Button size="lg">Large</Button>);
      const button = getByRole('button');
      expect(button).toBeTruthy();
    });

    it('should render all sizes', () => {
      const { getByText } = render(
        <>
          <Button size="sm">Small</Button>
          <Button size="md">Medium</Button>
          <Button size="lg">Large</Button>
        </>
      );
      expect(getByText('Small')).toBeTruthy();
      expect(getByText('Medium')).toBeTruthy();
      expect(getByText('Large')).toBeTruthy();
    });
  });

  // =============================================================================
  // DISABLED STATE TESTS
  // =============================================================================

  describe('Disabled State', () => {
    it('should render disabled button', () => {
      const { getByRole } = render(<Button disabled>Disabled</Button>);
      const button = getByRole('button');
      expect(button.props.disabled).toBe(true);
    });

    it('should have disabled accessibility state', () => {
      const { getByRole } = render(<Button disabled>Disabled</Button>);
      const button = getByRole('button');
      expect(button.props.accessibilityState.disabled).toBe(true);
    });

    it('should not call onPress when disabled', () => {
      const onPress = jest.fn();
      const { getByRole } = render(
        <Button disabled onPress={onPress}>
          Disabled
        </Button>
      );
      const button = getByRole('button');
      fireEvent.press(button);
      expect(onPress).not.toHaveBeenCalled();
    });

    it('should disable button when loading', () => {
      const { getByRole } = render(<Button loading>Loading</Button>);
      const button = getByRole('button');
      expect(button.props.disabled).toBe(true);
    });

    it('should have disabled accessibility state when loading', () => {
      const { getByRole } = render(<Button loading>Loading</Button>);
      const button = getByRole('button');
      expect(button.props.accessibilityState.disabled).toBe(true);
    });
  });

  // =============================================================================
  // INTERACTION TESTS
  // =============================================================================

  describe('Interactions', () => {
    it('should call onPress when pressed', () => {
      const onPress = jest.fn();
      const { getByRole } = render(<Button onPress={onPress}>Click</Button>);
      const button = getByRole('button');
      fireEvent.press(button);
      expect(onPress).toHaveBeenCalledTimes(1);
    });

    it('should call onPress multiple times on multiple presses', () => {
      const onPress = jest.fn();
      const { getByRole } = render(<Button onPress={onPress}>Click</Button>);
      const button = getByRole('button');
      fireEvent.press(button);
      fireEvent.press(button);
      fireEvent.press(button);
      expect(onPress).toHaveBeenCalledTimes(3);
    });

    it('should not call onPress when disabled', () => {
      const onPress = jest.fn();
      const { getByRole } = render(
        <Button disabled onPress={onPress}>
          Disabled
        </Button>
      );
      const button = getByRole('button');
      fireEvent.press(button);
      expect(onPress).not.toHaveBeenCalled();
    });

    it('should not call onPress when loading', () => {
      const onPress = jest.fn();
      const { getByRole } = render(
        <Button loading onPress={onPress}>
          Loading
        </Button>
      );
      const button = getByRole('button');
      fireEvent.press(button);
      expect(onPress).not.toHaveBeenCalled();
    });

    it('should trigger haptic feedback on press', () => {
      const Haptics = require('expo-haptics');
      const onPress = jest.fn();
      const { getByRole } = render(<Button onPress={onPress}>Click</Button>);
      const button = getByRole('button');
      fireEvent.press(button);
      expect(Haptics.impactAsync).toHaveBeenCalled();
    });

    it('should trigger heavy haptic for danger variant', () => {
      const Haptics = require('expo-haptics');
      const onPress = jest.fn();
      const { getByRole } = render(
        <Button variant="danger" onPress={onPress}>
          Delete
        </Button>
      );
      const button = getByRole('button');
      fireEvent.press(button);
      expect(Haptics.impactAsync).toHaveBeenCalledWith(
        Haptics.ImpactFeedbackStyle.Heavy
      );
    });

    it('should trigger medium haptic for primary variant', () => {
      const Haptics = require('expo-haptics');
      const onPress = jest.fn();
      const { getByRole } = render(
        <Button variant="primary" onPress={onPress}>
          Click
        </Button>
      );
      const button = getByRole('button');
      fireEvent.press(button);
      expect(Haptics.impactAsync).toHaveBeenCalledWith(
        Haptics.ImpactFeedbackStyle.Medium
      );
    });

    it('should trigger medium haptic for secondary variant', () => {
      const Haptics = require('expo-haptics');
      const onPress = jest.fn();
      const { getByRole } = render(
        <Button variant="secondary" onPress={onPress}>
          Click
        </Button>
      );
      const button = getByRole('button');
      fireEvent.press(button);
      expect(Haptics.impactAsync).toHaveBeenCalledWith(
        Haptics.ImpactFeedbackStyle.Medium
      );
    });
  });

  // =============================================================================
  // LOADING STATE TESTS
  // =============================================================================

  describe('Loading State', () => {
    it('should render loading state', () => {
      const { getByRole } = render(<Button loading>Loading</Button>);
      const button = getByRole('button');
      expect(button).toBeTruthy();
    });

    it('should have busy accessibility state when loading', () => {
      const { getByRole } = render(<Button loading>Loading</Button>);
      const button = getByRole('button');
      expect(button.props.accessibilityState.busy).toBe(true);
    });

    it('should not have busy accessibility state when not loading', () => {
      const { getByRole } = render(<Button>Not Loading</Button>);
      const button = getByRole('button');
      expect(button.props.accessibilityState.busy).toBe(false);
    });

    it('should disable button when loading', () => {
      const { getByRole } = render(<Button loading>Loading</Button>);
      const button = getByRole('button');
      expect(button.props.disabled).toBe(true);
    });

    it('should not call onPress when loading', () => {
      const onPress = jest.fn();
      const { getByRole } = render(
        <Button loading onPress={onPress}>
          Loading
        </Button>
      );
      const button = getByRole('button');
      fireEvent.press(button);
      expect(onPress).not.toHaveBeenCalled();
    });
  });

  // =============================================================================
  // COMBINATION TESTS
  // =============================================================================

  describe('Combinations', () => {
    it('should render primary small button', () => {
      const { getByText } = render(
        <Button variant="primary" size="sm">
          Small Primary
        </Button>
      );
      expect(getByText('Small Primary')).toBeTruthy();
    });

    it('should render secondary large button', () => {
      const { getByText } = render(
        <Button variant="secondary" size="lg">
          Large Secondary
        </Button>
      );
      expect(getByText('Large Secondary')).toBeTruthy();
    });

    it('should render danger medium button', () => {
      const { getByText } = render(
        <Button variant="danger" size="md">
          Medium Danger
        </Button>
      );
      expect(getByText('Medium Danger')).toBeTruthy();
    });

    it('should render disabled primary button', () => {
      const { getByRole } = render(
        <Button variant="primary" disabled>
          Disabled Primary
        </Button>
      );
      const button = getByRole('button');
      expect(button.props.disabled).toBe(true);
    });

    it('should render loading danger button', () => {
      const { getByRole } = render(
        <Button variant="danger" loading>
          Loading Danger
        </Button>
      );
      const button = getByRole('button');
      expect(button.props.disabled).toBe(true);
      expect(button.props.accessibilityState.busy).toBe(true);
    });

    it('should render all variants with all sizes', () => {
      const { getByText } = render(
        <>
          <Button variant="primary" size="sm">
            P-SM
          </Button>
          <Button variant="primary" size="md">
            P-MD
          </Button>
          <Button variant="primary" size="lg">
            P-LG
          </Button>
          <Button variant="secondary" size="sm">
            S-SM
          </Button>
          <Button variant="secondary" size="md">
            S-MD
          </Button>
          <Button variant="secondary" size="lg">
            S-LG
          </Button>
          <Button variant="danger" size="sm">
            D-SM
          </Button>
          <Button variant="danger" size="md">
            D-MD
          </Button>
          <Button variant="danger" size="lg">
            D-LG
          </Button>
        </>
      );
      expect(getByText('P-SM')).toBeTruthy();
      expect(getByText('P-MD')).toBeTruthy();
      expect(getByText('P-LG')).toBeTruthy();
      expect(getByText('S-SM')).toBeTruthy();
      expect(getByText('S-MD')).toBeTruthy();
      expect(getByText('S-LG')).toBeTruthy();
      expect(getByText('D-SM')).toBeTruthy();
      expect(getByText('D-MD')).toBeTruthy();
      expect(getByText('D-LG')).toBeTruthy();
    });
  });

  // =============================================================================
  // ACCESSIBILITY TESTS
  // =============================================================================

  describe('Accessibility', () => {
    it('should have button role', () => {
      const { getByRole } = render(<Button>Accessible</Button>);
      const button = getByRole('button');
      expect(button).toBeTruthy();
    });

    it('should have accessibility label from children', () => {
      const { getByLabelText } = render(<Button>Submit Form</Button>);
      expect(getByLabelText('Submit Form')).toBeTruthy();
    });

    it('should use custom accessibility label over children', () => {
      const { getByLabelText, queryByLabelText } = render(
        <Button accessibilityLabel="Custom">Children Text</Button>
      );
      expect(getByLabelText('Custom')).toBeTruthy();
      expect(queryByLabelText('Children Text')).toBeFalsy();
    });

    it('should have accessibility hint', () => {
      const { getByA11yHint } = render(
        <Button accessibilityHint="Submits the form">Submit</Button>
      );
      expect(getByA11yHint('Submits the form')).toBeTruthy();
    });

    it('should indicate disabled state in accessibility', () => {
      const { getByRole } = render(<Button disabled>Disabled</Button>);
      const button = getByRole('button');
      expect(button.props.accessibilityState.disabled).toBe(true);
    });

    it('should indicate loading state in accessibility', () => {
      const { getByRole } = render(<Button loading>Loading</Button>);
      const button = getByRole('button');
      expect(button.props.accessibilityState.busy).toBe(true);
    });

    it('should have correct accessibility state when both disabled and loading', () => {
      const { getByRole } = render(
        <Button disabled loading>
          Disabled Loading
        </Button>
      );
      const button = getByRole('button');
      expect(button.props.accessibilityState.disabled).toBe(true);
      expect(button.props.accessibilityState.busy).toBe(true);
    });
  });

  // =============================================================================
  // EDGE CASES
  // =============================================================================

  describe('Edge Cases', () => {
    it('should handle undefined onPress', () => {
      const { getByRole } = render(<Button>No Handler</Button>);
      const button = getByRole('button');
      expect(() => fireEvent.press(button)).not.toThrow();
    });

    it('should handle empty children', () => {
      const { getByRole } = render(<Button>{''}</Button>);
      const button = getByRole('button');
      expect(button).toBeTruthy();
    });

    it('should handle numeric children', () => {
      const { getByText } = render(<Button>{42}</Button>);
      expect(getByText('42')).toBeTruthy();
    });

    it('should handle custom style prop', () => {
      const { getByRole } = render(
        <Button style={{ marginTop: 10 }}>Styled</Button>
      );
      const button = getByRole('button');
      expect(button).toBeTruthy();
    });

    it('should handle rapid successive presses', () => {
      const onPress = jest.fn();
      const { getByRole } = render(<Button onPress={onPress}>Rapid</Button>);
      const button = getByRole('button');
      fireEvent.press(button);
      fireEvent.press(button);
      fireEvent.press(button);
      fireEvent.press(button);
      fireEvent.press(button);
      expect(onPress).toHaveBeenCalledTimes(5);
    });

    it('should handle state changes from disabled to enabled', () => {
      const { rerender, getByRole } = render(
        <Button disabled>Toggle</Button>
      );
      let button = getByRole('button');
      expect(button.props.disabled).toBe(true);

      rerender(<Button disabled={false}>Toggle</Button>);
      button = getByRole('button');
      expect(button.props.disabled).toBe(false);
    });

    it('should handle state changes from loading to not loading', () => {
      const { rerender, getByRole } = render(<Button loading>Toggle</Button>);
      let button = getByRole('button');
      expect(button.props.disabled).toBe(true);

      rerender(<Button loading={false}>Toggle</Button>);
      button = getByRole('button');
      expect(button.props.disabled).toBe(false);
    });
  });
});
