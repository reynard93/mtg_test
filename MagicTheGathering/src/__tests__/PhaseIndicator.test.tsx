import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { PhaseIndicator } from '../components/ui/PhaseIndicator';

// Mock react-native-reanimated with preset
jest.mock('react-native-reanimated', () => {
  const Reanimated = require('react-native-reanimated/mock');
  Reanimated.default.createAnimatedComponent = (Component: any) => Component;
  return Reanimated;
});

// Mock expo-linear-gradient
jest.mock('expo-linear-gradient', () => ({
  LinearGradient: ({ children }: any) => children,
}));

describe('PhaseIndicator', () => {
  describe('Full Mode Rendering', () => {
    it('should render phase indicator in full mode by default', () => {
      render(
        <PhaseIndicator
          phase="Beginning"
          step="Untap"
          isActive={false}
        />
      );
      
      // Check for step label
      expect(screen.getByText('UNTAP')).toBeTruthy();
    });

    it('should render all 5 phases in timeline', () => {
      render(
        <PhaseIndicator
          phase="Beginning"
          step="Untap"
          isActive={false}
        />
      );
      
      // Check for all phase short labels
      expect(screen.getByText('BEG')).toBeTruthy();
      expect(screen.getByText('M1')).toBeTruthy();
      expect(screen.getByText('CMB')).toBeTruthy();
      expect(screen.getByText('M2')).toBeTruthy();
      expect(screen.getByText('END')).toBeTruthy();
    });

    it('should display correct step label for Beginning phase', () => {
      render(
        <PhaseIndicator
          phase="Beginning"
          step="Untap"
          isActive={false}
        />
      );
      
      expect(screen.getByText('UNTAP')).toBeTruthy();
    });

    it('should display correct step label for Precombat Main phase', () => {
      render(
        <PhaseIndicator
          phase="Precombat Main"
          step="Main"
          isActive={false}
        />
      );
      
      expect(screen.getByText('MAIN')).toBeTruthy();
    });

    it('should display correct step label for Combat phase', () => {
      render(
        <PhaseIndicator
          phase="Combat"
          step="Begin Combat"
          isActive={false}
        />
      );
      
      expect(screen.getByText('BEGIN COMBAT')).toBeTruthy();
    });

    it('should display correct step label for Postcombat Main phase', () => {
      render(
        <PhaseIndicator
          phase="Postcombat Main"
          step="Main"
          isActive={false}
        />
      );
      
      expect(screen.getByText('MAIN')).toBeTruthy();
    });

    it('should display correct step label for Ending phase', () => {
      render(
        <PhaseIndicator
          phase="Ending"
          step="End Step"
          isActive={false}
        />
      );
      
      expect(screen.getByText('END STEP')).toBeTruthy();
    });

    it('should handle normalized phase names directly', () => {
      render(
        <PhaseIndicator
          phase="beginning"
          step="untap"
          isActive={false}
        />
      );
      
      expect(screen.getByText('BEG')).toBeTruthy();
      expect(screen.getByText('UNTAP')).toBeTruthy();
    });

    it('should handle all Beginning phase steps', () => {
      const steps = ['Untap', 'Upkeep', 'Draw'];
      
      steps.forEach((step) => {
        const { unmount } = render(
          <PhaseIndicator
            phase="Beginning"
            step={step}
            isActive={false}
          />
        );
        
        expect(screen.getByText(step.toUpperCase())).toBeTruthy();
        unmount();
      });
    });

    it('should handle all Combat phase steps', () => {
      const steps = [
        'Begin Combat',
        'Declare Attackers',
        'Declare Blockers',
        'First Strike Damage',
        'Combat Damage',
        'End Combat',
      ];
      
      steps.forEach((step) => {
        const { unmount } = render(
          <PhaseIndicator
            phase="Combat"
            step={step}
            isActive={false}
          />
        );
        
        const expectedText = step.toUpperCase();
        expect(screen.getByText(expectedText)).toBeTruthy();
        unmount();
      });
    });

    it('should handle all Ending phase steps', () => {
      const steps = ['End Step', 'Cleanup'];
      
      steps.forEach((step) => {
        const { unmount } = render(
          <PhaseIndicator
            phase="Ending"
            step={step}
            isActive={false}
          />
        );
        
        const expectedText = step.toUpperCase();
        expect(screen.getByText(expectedText)).toBeTruthy();
        unmount();
      });
    });

    it('should render with isActive false', () => {
      const { getByTestId } = render(
        <PhaseIndicator
          phase="Beginning"
          step="Untap"
          isActive={false}
        />
      );
      
      // Component should render without errors
      expect(getByTestId('linear-gradient')).toBeTruthy();
    });

    it('should render with isActive true', () => {
      const { getByTestId } = render(
        <PhaseIndicator
          phase="Beginning"
          step="Untap"
          isActive={true}
        />
      );
      
      // Component should render without errors
      expect(getByTestId('linear-gradient')).toBeTruthy();
    });
  });

  describe('Compact Mode Rendering', () => {
    it('should render phase indicator in compact mode', () => {
      render(
        <PhaseIndicator
          phase="Beginning"
          step="Untap"
          isActive={false}
          mode="compact"
        />
      );
      
      // Check for compact mode elements
      expect(screen.getByText('BEG')).toBeTruthy();
      expect(screen.getByText('UNTAP')).toBeTruthy();
    });

    it('should display phase short label in compact mode', () => {
      render(
        <PhaseIndicator
          phase="Precombat Main"
          step="Main"
          isActive={false}
          mode="compact"
        />
      );
      
      expect(screen.getByText('M1')).toBeTruthy();
    });

    it('should display step label in compact mode', () => {
      render(
        <PhaseIndicator
          phase="Combat"
          step="Begin Combat"
          isActive={false}
          mode="compact"
        />
      );
      
      expect(screen.getByText('BEGIN COMBAT')).toBeTruthy();
    });

    it('should render all phases in compact mode', () => {
      const phases = [
        { phase: 'Beginning', label: 'BEG' },
        { phase: 'Precombat Main', label: 'M1' },
        { phase: 'Combat', label: 'CMB' },
        { phase: 'Postcombat Main', label: 'M2' },
        { phase: 'Ending', label: 'END' },
      ];
      
      phases.forEach(({ phase, label }) => {
        const { unmount } = render(
          <PhaseIndicator
            phase={phase}
            step="Main"
            isActive={false}
            mode="compact"
          />
        );
        
        expect(screen.getByText(label)).toBeTruthy();
        unmount();
      });
    });

    it('should render with isActive false in compact mode', () => {
      const { getByTestId } = render(
        <PhaseIndicator
          phase="Beginning"
          step="Untap"
          isActive={false}
          mode="compact"
        />
      );
      
      expect(getByTestId('linear-gradient')).toBeTruthy();
    });

    it('should render with isActive true in compact mode', () => {
      const { getByTestId } = render(
        <PhaseIndicator
          phase="Beginning"
          step="Untap"
          isActive={true}
          mode="compact"
        />
      );
      
      expect(getByTestId('linear-gradient')).toBeTruthy();
    });

    it('should handle normalized phase names in compact mode', () => {
      render(
        <PhaseIndicator
          phase="combat"
          step="declare_attackers"
          isActive={false}
          mode="compact"
        />
      );
      
      expect(screen.getByText('CMB')).toBeTruthy();
      expect(screen.getByText('ATTACKERS')).toBeTruthy();
    });
  });

  describe('Phase Display', () => {
    it('should display Beginning phase correctly', () => {
      render(
        <PhaseIndicator
          phase="Beginning"
          step="Untap"
          isActive={false}
        />
      );
      
      expect(screen.getByText('BEG')).toBeTruthy();
    });

    it('should display Precombat Main phase correctly', () => {
      render(
        <PhaseIndicator
          phase="Precombat Main"
          step="Main"
          isActive={false}
        />
      );
      
      expect(screen.getByText('M1')).toBeTruthy();
    });

    it('should display Combat phase correctly', () => {
      render(
        <PhaseIndicator
          phase="Combat"
          step="Begin Combat"
          isActive={false}
        />
      );
      
      expect(screen.getByText('CMB')).toBeTruthy();
    });

    it('should display Postcombat Main phase correctly', () => {
      render(
        <PhaseIndicator
          phase="Postcombat Main"
          step="Main"
          isActive={false}
        />
      );
      
      expect(screen.getByText('M2')).toBeTruthy();
    });

    it('should display Ending phase correctly', () => {
      render(
        <PhaseIndicator
          phase="Ending"
          step="End Step"
          isActive={false}
        />
      );
      
      expect(screen.getByText('END')).toBeTruthy();
    });
  });

  describe('Step Display', () => {
    it('should display step when provided', () => {
      render(
        <PhaseIndicator
          phase="Beginning"
          step="Upkeep"
          isActive={false}
        />
      );
      
      expect(screen.getByText('UPKEEP')).toBeTruthy();
    });

    it('should display step in compact mode when provided', () => {
      render(
        <PhaseIndicator
          phase="Beginning"
          step="Draw"
          isActive={false}
          mode="compact"
        />
      );
      
      expect(screen.getByText('DRAW')).toBeTruthy();
    });

    it('should handle null step gracefully', () => {
      render(
        <PhaseIndicator
          phase="Precombat Main"
          step={null}
          isActive={false}
        />
      );
      
      // Should default to 'Main' step
      expect(screen.getByText('MAIN')).toBeTruthy();
    });

    it('should handle undefined step gracefully', () => {
      render(
        <PhaseIndicator
          phase="Postcombat Main"
          step={undefined as any}
          isActive={false}
        />
      );
      
      // Should default to 'Main' step
      expect(screen.getByText('MAIN')).toBeTruthy();
    });
  });

  describe('Active State', () => {
    it('should render with isActive true', () => {
      const { getByTestId } = render(
        <PhaseIndicator
          phase="Beginning"
          step="Untap"
          isActive={true}
        />
      );
      
      expect(getByTestId('linear-gradient')).toBeTruthy();
    });

    it('should render with isActive false', () => {
      const { getByTestId } = render(
        <PhaseIndicator
          phase="Beginning"
          step="Untap"
          isActive={false}
        />
      );
      
      expect(getByTestId('linear-gradient')).toBeTruthy();
    });

    it('should toggle isActive state', () => {
      const { rerender, getByTestId } = render(
        <PhaseIndicator
          phase="Beginning"
          step="Untap"
          isActive={false}
        />
      );
      
      expect(getByTestId('linear-gradient')).toBeTruthy();
      
      rerender(
        <PhaseIndicator
          phase="Beginning"
          step="Untap"
          isActive={true}
        />
      );
      
      expect(getByTestId('linear-gradient')).toBeTruthy();
    });

    it('should apply isActive styling in full mode', () => {
      const { getByTestId } = render(
        <PhaseIndicator
          phase="Beginning"
          step="Untap"
          isActive={true}
        />
      );
      
      // Component should render with active state
      expect(getByTestId('linear-gradient')).toBeTruthy();
    });

    it('should apply isActive styling in compact mode', () => {
      const { getByTestId } = render(
        <PhaseIndicator
          phase="Beginning"
          step="Untap"
          isActive={true}
          mode="compact"
        />
      );
      
      // Component should render with active state
      expect(getByTestId('linear-gradient')).toBeTruthy();
    });
  });

  describe('Mode Prop', () => {
    it('should default to full mode when mode is not provided', () => {
      render(
        <PhaseIndicator
          phase="Beginning"
          step="Untap"
          isActive={false}
        />
      );
      
      // Full mode shows all phases
      expect(screen.getByText('BEG')).toBeTruthy();
      expect(screen.getByText('M1')).toBeTruthy();
      expect(screen.getByText('CMB')).toBeTruthy();
      expect(screen.getByText('M2')).toBeTruthy();
      expect(screen.getByText('END')).toBeTruthy();
    });

    it('should render compact mode when mode is "compact"', () => {
      render(
        <PhaseIndicator
          phase="Beginning"
          step="Untap"
          isActive={false}
          mode="compact"
        />
      );
      
      // Compact mode shows phase and step
      expect(screen.getByText('BEG')).toBeTruthy();
      expect(screen.getByText('UNTAP')).toBeTruthy();
    });

    it('should render full mode when mode is "full"', () => {
      render(
        <PhaseIndicator
          phase="Beginning"
          step="Untap"
          isActive={false}
          mode="full"
        />
      );
      
      // Full mode shows all phases
      expect(screen.getByText('BEG')).toBeTruthy();
      expect(screen.getByText('M1')).toBeTruthy();
      expect(screen.getByText('CMB')).toBeTruthy();
      expect(screen.getByText('M2')).toBeTruthy();
      expect(screen.getByText('END')).toBeTruthy();
    });
  });

  describe('Phase Name Normalization', () => {
    it('should accept enum-style phase names', () => {
      const phases = [
        'Beginning',
        'Precombat Main',
        'Combat',
        'Postcombat Main',
        'Ending',
      ];
      
      phases.forEach((phase) => {
        const { unmount } = render(
          <PhaseIndicator
            phase={phase}
            step="Main"
            isActive={false}
          />
        );
        
        // Should render without errors
        expect(screen.getByText('MAIN')).toBeTruthy();
        unmount();
      });
    });

    it('should accept normalized phase names', () => {
      const phases = [
        'beginning',
        'precombat_main',
        'combat',
        'postcombat_main',
        'ending',
      ];
      
      phases.forEach((phase) => {
        const { unmount } = render(
          <PhaseIndicator
            phase={phase}
            step="main"
            isActive={false}
          />
        );
        
        // Should render without errors
        expect(screen.getByText('MAIN')).toBeTruthy();
        unmount();
      });
    });

    it('should default to Beginning phase for invalid phase', () => {
      render(
        <PhaseIndicator
          phase="InvalidPhase"
          step="Main"
          isActive={false}
        />
      );
      
      // Should default to Beginning phase
      expect(screen.getByText('BEG')).toBeTruthy();
    });
  });

  describe('Step Name Normalization', () => {
    it('should accept enum-style step names', () => {
      const steps = [
        'Untap',
        'Upkeep',
        'Draw',
        'Begin Combat',
        'Declare Attackers',
        'Declare Blockers',
        'First Strike Damage',
        'Combat Damage',
        'End Combat',
        'End Step',
        'Cleanup',
      ];
      
      steps.forEach((step) => {
        const { unmount } = render(
          <PhaseIndicator
            phase="Beginning"
            step={step}
            isActive={false}
          />
        );
        
        // Should render without errors
        expect(screen.getByText(step.toUpperCase())).toBeTruthy();
        unmount();
      });
    });

    it('should accept normalized step names', () => {
      const steps = [
        'untap',
        'upkeep',
        'draw',
        'main',
        'begin_combat',
        'declare_attackers',
        'declare_blockers',
        'first_strike_damage',
        'combat_damage',
        'end_combat',
        'end',
        'cleanup',
      ];
      
      steps.forEach((step) => {
        const { unmount } = render(
          <PhaseIndicator
            phase="Beginning"
            step={step}
            isActive={false}
          />
        );
        
        // Should render without errors
        expect(screen.getByText(step.toUpperCase())).toBeTruthy();
        unmount();
      });
    });

    it('should default to Main step for invalid step', () => {
      render(
        <PhaseIndicator
          phase="Beginning"
          step="InvalidStep"
          isActive={false}
        />
      );
      
      // Should default to Main step
      expect(screen.getByText('MAIN')).toBeTruthy();
    });
  });

  describe('Integration Tests', () => {
    it('should render complete phase indicator with all props', () => {
      render(
        <PhaseIndicator
          phase="Combat"
          step="Declare Attackers"
          isActive={true}
          mode="full"
        />
      );
      
      // Check phase timeline
      expect(screen.getByText('BEG')).toBeTruthy();
      expect(screen.getByText('M1')).toBeTruthy();
      expect(screen.getByText('CMB')).toBeTruthy();
      expect(screen.getByText('M2')).toBeTruthy();
      expect(screen.getByText('END')).toBeTruthy();
      
      // Check current step
      expect(screen.getByText('DECLARE ATTACKERS')).toBeTruthy();
    });

    it('should render compact phase indicator with all props', () => {
      render(
        <PhaseIndicator
          phase="Postcombat Main"
          step="Main"
          isActive={true}
          mode="compact"
        />
      );
      
      // Check compact display
      expect(screen.getByText('M2')).toBeTruthy();
      expect(screen.getByText('MAIN')).toBeTruthy();
    });

    it('should handle phase transitions', () => {
      const { rerender } = render(
        <PhaseIndicator
          phase="Beginning"
          step="Untap"
          isActive={true}
        />
      );
      
      expect(screen.getByText('UNTAP')).toBeTruthy();
      
      rerender(
        <PhaseIndicator
          phase="Precombat Main"
          step="Main"
          isActive={true}
        />
      );
      
      expect(screen.getByText('MAIN')).toBeTruthy();
    });

    it('should handle step transitions within same phase', () => {
      const { rerender } = render(
        <PhaseIndicator
          phase="Beginning"
          step="Untap"
          isActive={true}
        />
      );
      
      expect(screen.getByText('UNTAP')).toBeTruthy();
      
      rerender(
        <PhaseIndicator
          phase="Beginning"
          step="Upkeep"
          isActive={true}
        />
      );
      
      expect(screen.getByText('UPKEEP')).toBeTruthy();
    });

    it('should handle mode switching', () => {
      const { rerender } = render(
        <PhaseIndicator
          phase="Beginning"
          step="Untap"
          isActive={false}
          mode="full"
        />
      );
      
      // Full mode shows all phases
      expect(screen.getByText('BEG')).toBeTruthy();
      expect(screen.getByText('M1')).toBeTruthy();
      
      rerender(
        <PhaseIndicator
          phase="Beginning"
          step="Untap"
          isActive={false}
          mode="compact"
        />
      );
      
      // Compact mode shows only phase and step
      expect(screen.getByText('BEG')).toBeTruthy();
      expect(screen.getByText('UNTAP')).toBeTruthy();
    });
  });
});
