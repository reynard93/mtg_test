// Mock the store modules to avoid module caching issues
jest.mock('../store/uiStore', () => {
  const actual = jest.requireActual('../store/uiStore');
  return {
    ...actual,
    useUIStore: actual.useUIStore,
  };
});

import { useUIStore } from '../store/uiStore';
import { Zone, CardType, Rarity } from '../types';
import { CardInstance } from '../types/card';

// Helper function to create test CardInstance
const createTestCard = (overrides?: Partial<CardInstance>): CardInstance => ({
  instanceId: 'instance-1',
  card: {
    id: 'card-1',
    name: 'Test Card',
    manaCost: null,
    colorIdentity: [],
    types: [CardType.Creature],
    supertypes: [],
    subtypes: [],
    text: 'Test ability',
    flavorText: null,
    rarity: Rarity.Common,
  } as any,
  controllerId: 'player-1',
  ownerId: 'player-1',
  isTapped: false,
  isFlipped: false,
  isFaceDown: false,
  isPhasedOut: false,
  counters: [],
  attachedTo: null,
  attachments: [],
  damage: 0,
  markedDamage: 0,
  summoningSickness: false,
  isToken: false,
  isCommander: false,
  modifiedPower: null,
  modifiedToughness: null,
  ...overrides,
});

describe('UIStore', () => {
  // Reset store before each test
  beforeEach(() => {
    useUIStore.setState({
      selectedCard: null,
      targetingMode: false,
      validTargets: [],
      zoomCard: null,
      showZone: null,
      menuOpen: false,
      settingsOpen: false,
    });
  });

  describe('initial state', () => {
    it('should start with no selected card', () => {
      const state = useUIStore.getState();
      expect(state.selectedCard).toBeNull();
    });

    it('should start with targeting mode disabled', () => {
      const state = useUIStore.getState();
      expect(state.targetingMode).toBe(false);
    });

    it('should start with empty valid targets', () => {
      const state = useUIStore.getState();
      expect(state.validTargets).toHaveLength(0);
    });

    it('should start with no zoom card', () => {
      const state = useUIStore.getState();
      expect(state.zoomCard).toBeNull();
    });

    it('should start with no zone modal', () => {
      const state = useUIStore.getState();
      expect(state.showZone).toBeNull();
    });

    it('should start with menu closed', () => {
      const state = useUIStore.getState();
      expect(state.menuOpen).toBe(false);
    });

    it('should start with settings closed', () => {
      const state = useUIStore.getState();
      expect(state.settingsOpen).toBe(false);
    });
  });

  describe('selectCard', () => {
    it('should select a card by id', () => {
      useUIStore.getState().selectCard('card-123');

      const state = useUIStore.getState();
      expect(state.selectedCard).toBe('card-123');
    });

    it('should select a different card', () => {
      useUIStore.getState().selectCard('card-123');
      useUIStore.getState().selectCard('card-456');

      const state = useUIStore.getState();
      expect(state.selectedCard).toBe('card-456');
    });

    it('should deselect card with null', () => {
      useUIStore.getState().selectCard('card-123');
      useUIStore.getState().selectCard(null);

      const state = useUIStore.getState();
      expect(state.selectedCard).toBeNull();
    });

    it('should handle selecting null when no card is selected', () => {
      useUIStore.getState().selectCard(null);

      const state = useUIStore.getState();
      expect(state.selectedCard).toBeNull();
    });

    it('should handle empty string as valid card id', () => {
      useUIStore.getState().selectCard('');

      const state = useUIStore.getState();
      expect(state.selectedCard).toBe('');
    });
  });

  describe('enterTargetingMode', () => {
    it('should enable targeting mode with valid targets', () => {
      const targets = ['target-1', 'target-2', 'target-3'];

      useUIStore.getState().enterTargetingMode(targets);

      const state = useUIStore.getState();
      expect(state.targetingMode).toBe(true);
      expect(state.validTargets).toEqual(targets);
    });

    it('should enable targeting mode with empty targets array', () => {
      useUIStore.getState().enterTargetingMode([]);

      const state = useUIStore.getState();
      expect(state.targetingMode).toBe(true);
      expect(state.validTargets).toHaveLength(0);
    });

    it('should replace previous targets', () => {
      useUIStore.getState().enterTargetingMode(['target-1', 'target-2']);
      useUIStore.getState().enterTargetingMode(['target-3']);

      const state = useUIStore.getState();
      expect(state.validTargets).toEqual(['target-3']);
    });

    it('should handle single target', () => {
      useUIStore.getState().enterTargetingMode(['target-1']);

      const state = useUIStore.getState();
      expect(state.validTargets).toHaveLength(1);
      expect(state.validTargets[0]).toBe('target-1');
    });

    it('should handle many targets', () => {
      const targets = Array.from({ length: 100 }, (_, i) => `target-${i}`);

      useUIStore.getState().enterTargetingMode(targets);

      const state = useUIStore.getState();
      expect(state.validTargets).toHaveLength(100);
    });
  });

  describe('exitTargetingMode', () => {
    it('should disable targeting mode', () => {
      useUIStore.getState().enterTargetingMode(['target-1']);
      useUIStore.getState().exitTargetingMode();

      const state = useUIStore.getState();
      expect(state.targetingMode).toBe(false);
    });

    it('should clear valid targets', () => {
      useUIStore.getState().enterTargetingMode(['target-1', 'target-2']);
      useUIStore.getState().exitTargetingMode();

      const state = useUIStore.getState();
      expect(state.validTargets).toHaveLength(0);
    });

    it('should handle exiting when not in targeting mode', () => {
      useUIStore.getState().exitTargetingMode();

      const state = useUIStore.getState();
      expect(state.targetingMode).toBe(false);
      expect(state.validTargets).toHaveLength(0);
    });

    it('should clear targets even if called multiple times', () => {
      useUIStore.getState().enterTargetingMode(['target-1']);
      useUIStore.getState().exitTargetingMode();
      useUIStore.getState().exitTargetingMode();

      const state = useUIStore.getState();
      expect(state.targetingMode).toBe(false);
      expect(state.validTargets).toHaveLength(0);
    });
  });

  describe('targeting mode workflow', () => {
    it('should enter and exit targeting mode', () => {
      const targets = ['target-1', 'target-2'];

      useUIStore.getState().enterTargetingMode(targets);
      let state = useUIStore.getState();
      expect(state.targetingMode).toBe(true);
      expect(state.validTargets).toEqual(targets);

      useUIStore.getState().exitTargetingMode();
      state = useUIStore.getState();
      expect(state.targetingMode).toBe(false);
      expect(state.validTargets).toHaveLength(0);
    });

    it('should allow re-entering targeting mode with different targets', () => {
      useUIStore.getState().enterTargetingMode(['target-1']);
      useUIStore.getState().exitTargetingMode();
      useUIStore.getState().enterTargetingMode(['target-2', 'target-3']);

      const state = useUIStore.getState();
      expect(state.targetingMode).toBe(true);
      expect(state.validTargets).toEqual(['target-2', 'target-3']);
    });
  });

  describe('setZoomCard', () => {
    it('should set zoom card', () => {
      const card = createTestCard();

      useUIStore.getState().setZoomCard(card);

      const state = useUIStore.getState();
      expect(state.zoomCard).toEqual(card);
    });

    it('should replace previous zoom card', () => {
      const card1 = createTestCard({ instanceId: 'instance-1' });
      const card2 = createTestCard({ instanceId: 'instance-2' });

      useUIStore.getState().setZoomCard(card1);
      useUIStore.getState().setZoomCard(card2);

      const state = useUIStore.getState();
      expect(state.zoomCard?.instanceId).toBe('instance-2');
    });

    it('should clear zoom card with null', () => {
      const card = createTestCard();

      useUIStore.getState().setZoomCard(card);
      useUIStore.getState().setZoomCard(null);

      const state = useUIStore.getState();
      expect(state.zoomCard).toBeNull();
    });

    it('should handle setting null when no zoom card exists', () => {
      useUIStore.getState().setZoomCard(null);

      const state = useUIStore.getState();
      expect(state.zoomCard).toBeNull();
    });
  });

  describe('showZoneModal', () => {
    it('should show zone modal for hand', () => {
      useUIStore.getState().showZoneModal(Zone.Hand, 'player-1');

      const state = useUIStore.getState();
      expect(state.showZone).not.toBeNull();
      expect(state.showZone?.zone).toBe(Zone.Hand);
      expect(state.showZone?.playerId).toBe('player-1');
    });

    it('should show zone modal for library', () => {
      useUIStore.getState().showZoneModal(Zone.Library, 'player-2');

      const state = useUIStore.getState();
      expect(state.showZone?.zone).toBe(Zone.Library);
      expect(state.showZone?.playerId).toBe('player-2');
    });

    it('should show zone modal for graveyard', () => {
      useUIStore.getState().showZoneModal(Zone.Graveyard, 'player-1');

      const state = useUIStore.getState();
      expect(state.showZone?.zone).toBe(Zone.Graveyard);
    });

    it('should show zone modal for exile', () => {
      useUIStore.getState().showZoneModal(Zone.Exile, 'player-2');

      const state = useUIStore.getState();
      expect(state.showZone?.zone).toBe(Zone.Exile);
    });

    it('should show zone modal for battlefield', () => {
      useUIStore.getState().showZoneModal(Zone.Battlefield, 'player-1');

      const state = useUIStore.getState();
      expect(state.showZone?.zone).toBe(Zone.Battlefield);
    });

    it('should replace previous zone modal', () => {
      useUIStore.getState().showZoneModal(Zone.Hand, 'player-1');
      useUIStore.getState().showZoneModal(Zone.Graveyard, 'player-2');

      const state = useUIStore.getState();
      expect(state.showZone?.zone).toBe(Zone.Graveyard);
      expect(state.showZone?.playerId).toBe('player-2');
    });

    it('should handle same zone different player', () => {
      useUIStore.getState().showZoneModal(Zone.Hand, 'player-1');
      useUIStore.getState().showZoneModal(Zone.Hand, 'player-2');

      const state = useUIStore.getState();
      expect(state.showZone?.zone).toBe(Zone.Hand);
      expect(state.showZone?.playerId).toBe('player-2');
    });
  });

  describe('hideZoneModal', () => {
    it('should hide zone modal', () => {
      useUIStore.getState().showZoneModal(Zone.Hand, 'player-1');
      useUIStore.getState().hideZoneModal();

      const state = useUIStore.getState();
      expect(state.showZone).toBeNull();
    });

    it('should handle hiding when no modal is shown', () => {
      useUIStore.getState().hideZoneModal();

      const state = useUIStore.getState();
      expect(state.showZone).toBeNull();
    });

    it('should handle hiding multiple times', () => {
      useUIStore.getState().showZoneModal(Zone.Hand, 'player-1');
      useUIStore.getState().hideZoneModal();
      useUIStore.getState().hideZoneModal();

      const state = useUIStore.getState();
      expect(state.showZone).toBeNull();
    });
  });

  describe('zone modal workflow', () => {
    it('should show and hide zone modal', () => {
      useUIStore.getState().showZoneModal(Zone.Hand, 'player-1');
      let state = useUIStore.getState();
      expect(state.showZone).not.toBeNull();

      useUIStore.getState().hideZoneModal();
      state = useUIStore.getState();
      expect(state.showZone).toBeNull();
    });

    it('should switch between different zones', () => {
      useUIStore.getState().showZoneModal(Zone.Hand, 'player-1');
      useUIStore.getState().showZoneModal(Zone.Graveyard, 'player-1');
      useUIStore.getState().showZoneModal(Zone.Library, 'player-1');

      const state = useUIStore.getState();
      expect(state.showZone?.zone).toBe(Zone.Library);
    });
  });

  describe('toggleMenu', () => {
    it('should open menu when closed', () => {
      useUIStore.getState().toggleMenu();

      const state = useUIStore.getState();
      expect(state.menuOpen).toBe(true);
    });

    it('should close menu when open', () => {
      useUIStore.getState().toggleMenu();
      useUIStore.getState().toggleMenu();

      const state = useUIStore.getState();
      expect(state.menuOpen).toBe(false);
    });

    it('should toggle menu multiple times', () => {
      useUIStore.getState().toggleMenu();
      expect(useUIStore.getState().menuOpen).toBe(true);

      useUIStore.getState().toggleMenu();
      expect(useUIStore.getState().menuOpen).toBe(false);

      useUIStore.getState().toggleMenu();
      expect(useUIStore.getState().menuOpen).toBe(true);
    });

    it('should not affect other state', () => {
      useUIStore.getState().selectCard('card-1');
      useUIStore.getState().toggleMenu();

      const state = useUIStore.getState();
      expect(state.menuOpen).toBe(true);
      expect(state.selectedCard).toBe('card-1');
    });
  });

  describe('toggleSettings', () => {
    it('should open settings when closed', () => {
      useUIStore.getState().toggleSettings();

      const state = useUIStore.getState();
      expect(state.settingsOpen).toBe(true);
    });

    it('should close settings when open', () => {
      useUIStore.getState().toggleSettings();
      useUIStore.getState().toggleSettings();

      const state = useUIStore.getState();
      expect(state.settingsOpen).toBe(false);
    });

    it('should toggle settings multiple times', () => {
      useUIStore.getState().toggleSettings();
      expect(useUIStore.getState().settingsOpen).toBe(true);

      useUIStore.getState().toggleSettings();
      expect(useUIStore.getState().settingsOpen).toBe(false);

      useUIStore.getState().toggleSettings();
      expect(useUIStore.getState().settingsOpen).toBe(true);
    });

    it('should not affect other state', () => {
      useUIStore.getState().selectCard('card-1');
      useUIStore.getState().toggleSettings();

      const state = useUIStore.getState();
      expect(state.settingsOpen).toBe(true);
      expect(state.selectedCard).toBe('card-1');
    });
  });

  describe('menu and settings independence', () => {
    it('should allow menu and settings to be open simultaneously', () => {
      useUIStore.getState().toggleMenu();
      useUIStore.getState().toggleSettings();

      const state = useUIStore.getState();
      expect(state.menuOpen).toBe(true);
      expect(state.settingsOpen).toBe(true);
    });

    it('should toggle menu without affecting settings', () => {
      useUIStore.getState().toggleSettings();
      useUIStore.getState().toggleMenu();
      useUIStore.getState().toggleMenu();

      const state = useUIStore.getState();
      expect(state.menuOpen).toBe(false);
      expect(state.settingsOpen).toBe(true);
    });

    it('should toggle settings without affecting menu', () => {
      useUIStore.getState().toggleMenu();
      useUIStore.getState().toggleSettings();
      useUIStore.getState().toggleSettings();

      const state = useUIStore.getState();
      expect(state.menuOpen).toBe(true);
      expect(state.settingsOpen).toBe(false);
    });
  });

  describe('complex state interactions', () => {
    it('should handle card selection with targeting mode', () => {
      useUIStore.getState().selectCard('card-1');
      useUIStore.getState().enterTargetingMode(['target-1', 'target-2']);

      const state = useUIStore.getState();
      expect(state.selectedCard).toBe('card-1');
      expect(state.targetingMode).toBe(true);
      expect(state.validTargets).toHaveLength(2);
    });

    it('should handle zoom card with zone modal', () => {
      const card = createTestCard();

      useUIStore.getState().setZoomCard(card);
      useUIStore.getState().showZoneModal(Zone.Hand, 'player-1');

      const state = useUIStore.getState();
      expect(state.zoomCard).not.toBeNull();
      expect(state.showZone).not.toBeNull();
    });

    it('should handle all UI elements open', () => {
      useUIStore.getState().selectCard('card-1');
      useUIStore.getState().enterTargetingMode(['target-1']);
      useUIStore.getState().toggleMenu();
      useUIStore.getState().toggleSettings();

      const card = createTestCard();

      useUIStore.getState().setZoomCard(card);
      useUIStore.getState().showZoneModal(Zone.Hand, 'player-1');

      const state = useUIStore.getState();
      expect(state.selectedCard).toBe('card-1');
      expect(state.targetingMode).toBe(true);
      expect(state.menuOpen).toBe(true);
      expect(state.settingsOpen).toBe(true);
      expect(state.zoomCard).not.toBeNull();
      expect(state.showZone).not.toBeNull();
    });

    it('should reset targeting mode without affecting other state', () => {
      useUIStore.getState().selectCard('card-1');
      useUIStore.getState().enterTargetingMode(['target-1']);
      useUIStore.getState().toggleMenu();

      useUIStore.getState().exitTargetingMode();

      const state = useUIStore.getState();
      expect(state.selectedCard).toBe('card-1');
      expect(state.targetingMode).toBe(false);
      expect(state.validTargets).toHaveLength(0);
      expect(state.menuOpen).toBe(true);
    });

    it('should clear zoom card without affecting other state', () => {
      useUIStore.getState().selectCard('card-1');
      useUIStore.getState().toggleSettings();

      const card = createTestCard();

      useUIStore.getState().setZoomCard(card);
      useUIStore.getState().setZoomCard(null);

      const state = useUIStore.getState();
      expect(state.selectedCard).toBe('card-1');
      expect(state.zoomCard).toBeNull();
      expect(state.settingsOpen).toBe(true);
    });
  });

  describe('edge cases', () => {
    it('should handle rapid state changes', () => {
      useUIStore.getState().selectCard('card-1');
      useUIStore.getState().selectCard('card-2');
      useUIStore.getState().selectCard('card-3');
      useUIStore.getState().selectCard(null);

      const state = useUIStore.getState();
      expect(state.selectedCard).toBeNull();
    });

    it('should handle rapid targeting mode changes', () => {
      useUIStore.getState().enterTargetingMode(['target-1']);
      useUIStore.getState().exitTargetingMode();
      useUIStore.getState().enterTargetingMode(['target-2']);
      useUIStore.getState().exitTargetingMode();

      const state = useUIStore.getState();
      expect(state.targetingMode).toBe(false);
      expect(state.validTargets).toHaveLength(0);
    });

    it('should handle rapid menu toggles', () => {
      for (let i = 0; i < 10; i++) {
        useUIStore.getState().toggleMenu();
      }

      const state = useUIStore.getState();
      expect(state.menuOpen).toBe(false);
    });

    it('should handle rapid settings toggles', () => {
      for (let i = 0; i < 10; i++) {
        useUIStore.getState().toggleSettings();
      }

      const state = useUIStore.getState();
      expect(state.settingsOpen).toBe(false);
    });

    it('should handle special characters in card id', () => {
      const specialId = 'card-!@#$%^&*()_+-=[]{}|;:,.<>?';

      useUIStore.getState().selectCard(specialId);

      const state = useUIStore.getState();
      expect(state.selectedCard).toBe(specialId);
    });

    it('should handle very long card id', () => {
      const longId = 'card-' + 'x'.repeat(1000);

      useUIStore.getState().selectCard(longId);

      const state = useUIStore.getState();
      expect(state.selectedCard).toBe(longId);
    });

    it('should handle large number of targets', () => {
      const targets = Array.from({ length: 1000 }, (_, i) => `target-${i}`);

      useUIStore.getState().enterTargetingMode(targets);

      const state = useUIStore.getState();
      expect(state.validTargets).toHaveLength(1000);
    });
  });
});
