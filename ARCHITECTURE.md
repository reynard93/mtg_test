# Magic: The Gathering - System Architecture

## Overview

A cross-platform mobile MTG game built with React Native, Expo, and TypeScript. Features a complete game engine, fantasy-themed UI components, and a comprehensive mana system.

```
+-----------------------------------------------------------------------------------+
|                           MAGIC: THE GATHERING MOBILE APP                          |
+-----------------------------------------------------------------------------------+
|  Platform: React Native 0.81 + Expo 54  |  Language: TypeScript 5.9              |
|  State: Zustand 5.0                     |  UI: Reanimated 4.2 + SVG              |
+-----------------------------------------------------------------------------------+
```

---

## High-Level Architecture

```
+===========================================================================+
|                              APPLICATION LAYER                             |
+===========================================================================+
|                                                                           |
|    +------------------+    +------------------+    +------------------+    |
|    |   MainMenu.tsx   |    |  GameScreen.tsx  |    | LoadingScreen.tsx|    |
|    |   (Entry Point)  |    |   (Game Board)   |    |   (Init State)   |    |
|    +--------+---------+    +--------+---------+    +--------+---------+    |
|             |                       |                       |              |
|             +----------+------------+----------+------------+              |
|                        |                       |                           |
|                        v                       v                           |
|              +------------------+    +------------------+                  |
|              |  AppNavigator   |    |     App.tsx      |                  |
|              | (Screen Router) |<---| (Root Component) |                  |
|              +------------------+    +------------------+                  |
|                                                                           |
+===========================================================================+
                                       |
                                       v
+===========================================================================+
|                              COMPONENT LAYER                               |
+===========================================================================+
|                                                                           |
|   +-------------------------+  +-------------------------+                |
|   |      UI LIBRARY         |  |    CARD COMPONENTS      |                |
|   +-------------------------+  +-------------------------+                |
|   | - Button                |  | - CardFrame             |                |
|   | - IconButton            |  | - CardBorder            |                |
|   | - LifeCounter           |  | - CreatureFrame         |                |
|   | - PhaseIndicator        |  | - SpellFrame            |                |
|   | - TurnIndicator         |  | - LandFrame             |                |
|   | - ZoneCounter           |  | - ArtifactFrame         |                |
|   | - PlayerAvatar          |  | - PlaneswalkerFrame     |                |
|   | - Modal                 |  +-------------------------+                |
|   | - Toast                 |                                             |
|   +-------------------------+  +-------------------------+                |
|                                |   MANA SYMBOLS          |                |
|   +-------------------------+  +-------------------------+                |
|   |       THEME             |  | - ManaSymbol            |                |
|   +-------------------------+  | - ManaCostDisplay       |                |
|   | colors, typography,     |  | - WhiteMana, BlueMana   |                |
|   | spacing, shadows,       |  | - BlackMana, RedMana    |                |
|   | animation, gradients    |  | - GreenMana, Colorless  |                |
|   +-------------------------+  | - HybridMana, Phyrexian |                |
|                                +-------------------------+                |
|                                                                           |
+===========================================================================+
                                       |
                                       v
+===========================================================================+
|                              STATE LAYER (Zustand)                         |
+===========================================================================+
|                                                                           |
|   +-------------+  +-------------+  +-------------+  +-------------+      |
|   | gameStore   |  |playerStore  |  |battlefield  |  | combatStore |      |
|   +-------------+  +-------------+  |   Store     |  +-------------+      |
|   | - gameId    |  | - players   |  +-------------+  | - inCombat  |      |
|   | - phase     |  | - life      |  | - permanents|  | - attackers |      |
|   | - step      |  | - manaPool  |  | - tapped    |  | - blockers  |      |
|   | - turn      |  | - hand      |  | - counters  |  | - damage    |      |
|   | - stack     |  | - library   |  | - attached  |  +-------------+      |
|   | - priority  |  | - graveyard |  +-------------+                       |
|   +-------------+  +-------------+                   +-------------+      |
|                                                      |  uiStore    |      |
|                                                      +-------------+      |
|                                                      | - selected  |      |
|                                                      | - targeting |      |
|                                                      | - modals    |      |
|                                                      +-------------+      |
|                                                                           |
+===========================================================================+
                                       |
                                       v
+===========================================================================+
|                              ENGINE LAYER                                  |
+===========================================================================+
|                                                                           |
|   +------------------+  +------------------+  +------------------+         |
|   |   phases.ts      |  |   priority.ts    |  |    stack.ts      |         |
|   +------------------+  +------------------+  +------------------+         |
|   | PHASE_ORDER:     |  | PriorityManager: |  | GameStack:       |         |
|   | Beginning        |  | - getPriority()  |  | - push()         |         |
|   | PrecombatMain    |  | - pass()         |  | - pop()          |         |
|   | Combat           |  | - takeAction()   |  | - peek()         |         |
|   | PostcombatMain   |  | - allPassed()    |  | - isEmpty()      |         |
|   | Ending           |  +------------------+  +------------------+         |
|   +------------------+                                                    |
|                         +------------------+                              |
|   +------------------+  |   combat.ts      |                              |
|   |  Step Mapping    |  +------------------+                              |
|   +------------------+  | CombatManager:   |                              |
|   | Beginning:       |  | - declareAttack()|                              |
|   |   Untap,Upkeep,  |  | - declareBlock() |                              |
|   |   Draw           |  | - assignDamage() |                              |
|   | Combat:          |  | - canAttack()    |                              |
|   |   BeginCombat,   |  | - canBlock()     |                              |
|   |   DeclareAttack, |  | - keywords check |                              |
|   |   DeclareBlock,  |  +------------------+                              |
|   |   CombatDamage,  |                                                    |
|   |   EndCombat      |                                                    |
|   | Ending:          |                                                    |
|   |   EndStep,       |                                                    |
|   |   Cleanup        |                                                    |
|   +------------------+                                                    |
|                                                                           |
+===========================================================================+
                                       |
                                       v
+===========================================================================+
|                              MANA SYSTEM                                   |
+===========================================================================+
|                                                                           |
|   +------------------+  +------------------+  +------------------+         |
|   |   colors.ts      |  |   manaCost.ts    |  |   manaPool.ts    |         |
|   +------------------+  +------------------+  +------------------+         |
|   | ManaColor enum:  |  | parseManaString()|  | ManaPool class:  |         |
|   | W, U, B, R, G, C |  | getConvertedCost |  | - add()          |         |
|   | Color utilities  |  | formatManaCost() |  | - remove()       |         |
|   | RGB values       |  | hasXInCost()     |  | - canPay()       |         |
|   +------------------+  +------------------+  | - clone()        |         |
|                                              +------------------+         |
|   +------------------+                                                    |
|   |  manaPayment.ts  |                                                    |
|   +------------------+                                                    |
|   | validatePayment()|                                                    |
|   | suggestPayment() |                                                    |
|   | autoPayment()    |                                                    |
|   +------------------+                                                    |
|                                                                           |
+===========================================================================+
                                       |
                                       v
+===========================================================================+
|                              DATA LAYER                                    |
+===========================================================================+
|                                                                           |
|   +---------------------------+    +---------------------------+          |
|   |     cardDatabase.ts       |    |     sampleCards.ts        |          |
|   +---------------------------+    +---------------------------+          |
|   | CardDatabase (Singleton)  |    | Sample card definitions:  |          |
|   | - getCard(id)             |    | - sampleCreatures[]       |          |
|   | - getAllCards()           |    | - sampleInstants[]        |          |
|   | - searchCards(query)      |    | - sampleSorceries[]       |          |
|   | - filterCards(filter)     |    | - sampleArtifacts[]       |          |
|   | - getByType()             |    | - sampleLands[]           |          |
|   | - getByColor()            |    +---------------------------+          |
|   | - getByRarity()           |                                           |
|   +---------------------------+                                           |
|                                                                           |
+===========================================================================+
                                       |
                                       v
+===========================================================================+
|                              TYPE SYSTEM                                   |
+===========================================================================+
|                                                                           |
|   +-------------+  +-------------+  +-------------+  +-------------+      |
|   |  game.ts    |  |  card.ts    |  | player.ts   |  |  mana.ts    |      |
|   +-------------+  +-------------+  +-------------+  +-------------+      |
|   | Phase enum  |  | CardType    |  | Player      |  | ManaColor   |      |
|   | Step enum   |  | Rarity      |  | CardZones   |  | ManaSymbol  |      |
|   | Zone enum   |  | Card types  |  | Counters    |  | ManaCost    |      |
|   | StackItem   |  | CardInstance|  +-------------+  | ManaPool    |      |
|   | GameState   |  +-------------+                   +-------------+      |
|   +-------------+                   +-------------+                       |
|                                     |abilities.ts |                       |
|                                     +-------------+                       |
|                                     | AbilityType |                       |
|                                     | Keywords    |                       |
|                                     | Costs       |                       |
|                                     | Effects     |                       |
|                                     +-------------+                       |
|                                                                           |
+===========================================================================+
```

---

## Data Flow Diagram

```
+-----------------------------------------------------------------------+
|                         USER INTERACTION FLOW                          |
+-----------------------------------------------------------------------+

  User Tap/Gesture
        |
        v
+---------------+     +---------------+     +---------------+
|   UI Layer    |---->|  Store Layer  |---->| Engine Layer  |
| (Components)  |     |   (Zustand)   |     |  (Game Logic) |
+---------------+     +---------------+     +---------------+
        ^                    |                     |
        |                    v                     v
        |            +---------------+     +---------------+
        |            |  Data Layer   |     |  Mana System  |
        |            | (CardDatabase)|     |   (Payment)   |
        |            +---------------+     +---------------+
        |                    |                     |
        +--------------------+---------------------+
                             |
                             v
                    Re-render with new state


EXAMPLE: CAST A SPELL
=====================

1. User taps card in hand
        |
        v
2. uiStore.selectCard(cardId)
        |
        v
3. User taps "Cast" button
        |
        v
4. manaPayment.validatePayment(pool, cost)
        |
        +---> If invalid: Toast "Insufficient mana"
        |
        v
5. manaPool.pay(cost)
        |
        v
6. gameStore.addToStack(spell)
        |
        v
7. playerStore.moveCard(hand -> stack)
        |
        v
8. UI re-renders with card on stack
        |
        v
9. priority.pass() -> opponent gets priority
```

---

## Component Hierarchy

```
App.tsx
    |
    +-- AppNavigator.tsx
            |
            +-- MainMenu.tsx
            |       |
            |       +-- Button (Play)
            |       +-- Button (Deck Builder)
            |       +-- Button (Multiplayer)
            |       +-- Button (Settings)
            |
            +-- GameScreen.tsx
            |       |
            |       +-- Opponent Area
            |       |       +-- PlayerAvatar
            |       |       +-- LifeCounter
            |       |       +-- Battlefield (empty zone)
            |       |
            |       +-- Center Area
            |       |       +-- PhaseIndicator
            |       |       +-- TurnIndicator
            |       |       +-- Combat Status
            |       |
            |       +-- Player Area
            |       |       +-- Battlefield (empty zone)
            |       |       +-- Hand Zone
            |       |       +-- PlayerAvatar
            |       |       +-- LifeCounter
            |       |
            |       +-- Controls
            |               +-- Button (Next Step)
            |               +-- Button (Pass)
            |               +-- Button (Concede)
            |
            +-- LoadingScreen.tsx
                    |
                    +-- ActivityIndicator
                    +-- Loading Message
```

---

## State Store Architecture

```
+===========================================================================+
|                         ZUSTAND STATE STORES                              |
+===========================================================================+

gameStore                    playerStore                  battlefieldStore
+-----------------------+    +-----------------------+    +-----------------------+
| State:                |    | State:                |    | State:                |
| - gameId: string      |    | - players: Record<    |    | - permanents: Record< |
| - phase: Phase        |    |     id, Player>       |    |     playerId,         |
| - step: Step          |    |                       |    |     CardInstance[]>   |
| - turn: number        |    | Player:               |    |                       |
| - activePlayerId      |    | - id, name            |    | Actions:              |
| - priorityPlayerId    |    | - life: number        |    | - addPermanent()      |
| - stack: StackItem[]  |    | - manaPool            |    | - removePermanent()   |
|                       |    | - hand: Card[]        |    | - tapPermanent()      |
| Actions:              |    | - library: Card[]     |    | - untapAll()          |
| - startGame()         |    | - battlefield         |    | - addCounter()        |
| - endGame()           |    | - graveyard           |    | - removeCounter()     |
| - nextPhase()         |    | - exile               |    | - attachCard()        |
| - nextStep()          |    | - commandZone         |    | - detachCard()        |
| - addToStack()        |    |                       |    +-----------------------+
| - resolveStack()      |    | Actions:              |
| - passPriority()      |    | - addPlayer()         |    combatStore
+-----------------------+    | - updateLife()        |    +-----------------------+
                             | - addMana()           |    | State:                |
                             | - drawCard()          |    | - inCombat: boolean   |
uiStore                      | - moveCard()          |    | - attackers: Map      |
+-----------------------+    +-----------------------+    | - blockers: Map       |
| State:                |                                 | - damageAssignment    |
| - selectedCard        |                                 |                       |
| - targetingMode       |                                 | Actions:              |
| - validTargets[]      |                                 | - startCombat()       |
| - zoomCard            |                                 | - endCombat()         |
| - showZone            |                                 | - declareAttacker()   |
| - menuOpen            |                                 | - declareBlocker()    |
| - settingsOpen        |                                 | - assignDamage()      |
|                       |                                 +-----------------------+
| Actions:              |
| - selectCard()        |
| - enterTargetingMode()|
| - exitTargetingMode() |
| - setZoomCard()       |
| - showZoneModal()     |
| - hideZoneModal()     |
+-----------------------+
```

---

## Turn Structure (MTG Rules)

```
+===========================================================================+
|                          TURN STRUCTURE                                    |
+===========================================================================+

TURN N (Active Player)
|
+-- BEGINNING PHASE
|       |
|       +-- Untap Step
|       |       - Untap all permanents
|       |       - No priority
|       |
|       +-- Upkeep Step
|       |       - "At the beginning of upkeep" triggers
|       |       - Players receive priority
|       |
|       +-- Draw Step
|               - Active player draws a card
|               - "When you draw" triggers
|               - Players receive priority
|
+-- PRECOMBAT MAIN PHASE
|       |
|       - Play lands (1 per turn)
|       - Cast spells (sorcery speed)
|       - Players receive priority
|
+-- COMBAT PHASE
|       |
|       +-- Beginning of Combat Step
|       |       - "At beginning of combat" triggers
|       |       - Players receive priority
|       |
|       +-- Declare Attackers Step
|       |       - Active player declares attackers
|       |       - Tap attacking creatures
|       |       - "When attacks" triggers
|       |       - Players receive priority
|       |
|       +-- Declare Blockers Step
|       |       - Defending player declares blockers
|       |       - "When blocks" triggers
|       |       - Players receive priority
|       |
|       +-- Combat Damage Step
|       |       - Assign and deal damage
|       |       - First strike damage (if any)
|       |       - Regular damage
|       |       - Players receive priority
|       |
|       +-- End of Combat Step
|               - "At end of combat" triggers
|               - Remove creatures from combat
|               - Players receive priority
|
+-- POSTCOMBAT MAIN PHASE
|       |
|       - Same as Precombat Main Phase
|       - Second opportunity for sorcery-speed actions
|
+-- ENDING PHASE
        |
        +-- End Step
        |       - "At the beginning of end step" triggers
        |       - Players receive priority
        |
        +-- Cleanup Step
                - Active player discards to hand size (7)
                - Remove damage from creatures
                - "Until end of turn" effects end
                - No priority (usually)

TURN N+1...
```

---

## Stack Resolution

```
+===========================================================================+
|                         STACK (LIFO)                                       |
+===========================================================================+

                    TOP (Resolves First)
                    +-------------------+
                    | Ability 3         |  <-- Most recent
                    +-------------------+
                    | Instant 2         |
                    +-------------------+
                    | Creature Spell 1  |  <-- Oldest
                    +-------------------+
                    BOTTOM

Resolution Order:
1. All players pass priority
2. Pop top item from stack
3. Resolve effect
4. Check for triggers
5. Active player receives priority
6. Repeat until stack is empty

PRIORITY PASSING:
+------------+     +------------+
| Player A   |---->| Player B   |
| (Active)   |     | (Non-act)  |
+------------+     +------------+
     ^                   |
     |                   |
     +-------------------+
       Both pass = resolve
```

---

## Mana System

```
+===========================================================================+
|                         MANA COLORS                                        |
+===========================================================================+

    +-------+  +-------+  +-------+  +-------+  +-------+  +-------+
    |   W   |  |   U   |  |   B   |  |   R   |  |   G   |  |   C   |
    | White |  | Blue  |  | Black |  |  Red  |  | Green |  |Clrless|
    +-------+  +-------+  +-------+  +-------+  +-------+  +-------+
    #F8F6D8   #0E68AB    #150B00   #D3202A    #00733E   #CBC2BF

MANA COST PARSING:
  "{2}{W}{W}" -> [Generic(2), White, White] -> CMC: 4
  "{X}{R}{R}" -> [X, Red, Red] -> CMC: 2+X

MANA POOL:
  +------------------------------------------+
  | W: 2 | U: 0 | B: 1 | R: 3 | G: 0 | C: 1  |
  +------------------------------------------+

PAYMENT VALIDATION:
  Cost: {1}{R}{R}
  Pool: W:0, U:0, B:1, R:3, G:0, C:1
  
  1. Check colored requirements: R:2 needed, R:3 available ✓
  2. Check generic: 1 needed, (B:1 + C:1) = 2 available ✓
  3. Payment valid!
```

---

## Test Coverage Map

```
+===========================================================================+
|                         TEST COVERAGE                                      |
+===========================================================================+

COVERED (96%+ overall):
+---------------------+-------+------------------------------------------+
| Module              | Cov.  | Test Files                               |
+---------------------+-------+------------------------------------------+
| engine/phases.ts    | 100%  | phases.test.ts (151 lines)               |
| engine/priority.ts  | 100%  | priority.test.ts (174 lines)             |
| engine/stack.ts     | 100%  | stack.test.ts (253 lines)                |
| engine/combat.ts    | 97%   | combat.test.ts (304 lines)               |
| store/gameStore.ts  | 90%   | gameStore.test.ts (219 lines)            |
| store/playerStore   | 85%   | playerStore.test.ts (260 lines)          |
| store/battlefield   | 95%   | battlefieldStore.test.ts (291 lines)     |
| store/combatStore   | 88%   | combatStore.test.ts (188 lines)          |
| data/cardDatabase   | 97%   | cardDatabase.test.ts (217 lines)         |
| types/typeGuards    | 100%  | typeGuards.test.ts (310 lines)           |
| types/mana.ts       | 100%  | mana.test.ts (163 lines)                 |
+---------------------+-------+------------------------------------------+

NOT COVERED:
+---------------------+-------+------------------------------------------+
| Module              | Cov.  | Notes                                    |
+---------------------+-------+------------------------------------------+
| store/uiStore.ts    | 0%    | Needs widget testing                     |
| mana/colors.ts      | 0%    | Excluded from coverage                   |
| mana/manaCost.ts    | 0%    | Excluded from coverage                   |
| mana/manaPayment.ts | 0%    | Excluded from coverage                   |
| mana/manaPool.ts    | 0%    | Excluded from coverage                   |
| components/*.tsx    | 0%    | React Native components                  |
| screens/*.tsx       | 0%    | Screen components                        |
+---------------------+-------+------------------------------------------+
```

---

## File Structure

```
MagicTheGathering/
|
+-- src/
|   |
|   +-- App.tsx                    # Root component
|   +-- index.ts                   # Entry point
|   |
|   +-- navigation/
|   |   +-- AppNavigator.tsx       # Screen routing
|   |   +-- types.ts               # Navigation types
|   |   +-- index.ts
|   |
|   +-- screens/
|   |   +-- GameScreen.tsx         # Main game UI
|   |   +-- MainMenu.tsx           # Menu screen
|   |   +-- LoadingScreen.tsx      # Loading state
|   |   +-- index.ts
|   |
|   +-- components/
|   |   +-- ui/
|   |   |   +-- theme.ts           # Design system
|   |   |   +-- Button.tsx
|   |   |   +-- IconButton.tsx
|   |   |   +-- LifeCounter.tsx
|   |   |   +-- PhaseIndicator.tsx
|   |   |   +-- TurnIndicator.tsx
|   |   |   +-- ZoneCounter.tsx
|   |   |   +-- PlayerAvatar.tsx
|   |   |   +-- Modal.tsx
|   |   |   +-- Toast.tsx
|   |   |   +-- index.ts
|   |   |
|   |   +-- CardFrame/
|   |   |   +-- CardFrame.tsx      # Main card component
|   |   |   +-- CardBorder.tsx
|   |   |   +-- FrameColors.ts
|   |   |   +-- frames/
|   |   |       +-- CreatureFrame.tsx
|   |   |       +-- SpellFrame.tsx
|   |   |       +-- LandFrame.tsx
|   |   |       +-- ArtifactFrame.tsx
|   |   |       +-- PlaneswalkerFrame.tsx
|   |   |
|   |   +-- ManaSymbol/
|   |       +-- ManaSymbol.tsx
|   |       +-- ManaCostDisplay.tsx
|   |       +-- symbols/
|   |           +-- WhiteMana.tsx
|   |           +-- BlueMana.tsx
|   |           +-- BlackMana.tsx
|   |           +-- RedMana.tsx
|   |           +-- GreenMana.tsx
|   |           +-- ColorlessMana.tsx
|   |           +-- GenericMana.tsx
|   |           +-- HybridMana.tsx
|   |           +-- PhyrexianMana.tsx
|   |
|   +-- store/
|   |   +-- gameStore.ts           # Game state
|   |   +-- playerStore.ts         # Player state
|   |   +-- battlefieldStore.ts    # Permanents
|   |   +-- combatStore.ts         # Combat state
|   |   +-- uiStore.ts             # UI state
|   |   +-- index.ts
|   |
|   +-- engine/
|   |   +-- phases.ts              # Turn phases
|   |   +-- priority.ts            # Priority system
|   |   +-- stack.ts               # Stack management
|   |   +-- combat.ts              # Combat rules
|   |   +-- index.ts
|   |
|   +-- mana/
|   |   +-- colors.ts              # Color utilities
|   |   +-- manaCost.ts            # Cost parsing
|   |   +-- manaPool.ts            # Pool management
|   |   +-- manaPayment.ts         # Payment validation
|   |   +-- index.ts
|   |
|   +-- types/
|   |   +-- game.ts                # Game types
|   |   +-- card.ts                # Card types
|   |   +-- player.ts              # Player types
|   |   +-- mana.ts                # Mana types
|   |   +-- abilities.ts           # Ability types
|   |   +-- index.ts
|   |
|   +-- data/
|   |   +-- cardDatabase.ts        # Card repository
|   |   +-- sampleCards.ts         # Sample data
|   |   +-- index.ts
|   |
|   +-- __tests__/
|       +-- setup.ts               # Test setup
|       +-- gameStore.test.ts
|       +-- playerStore.test.ts
|       +-- battlefieldStore.test.ts
|       +-- combatStore.test.ts
|       +-- combat.test.ts
|       +-- phases.test.ts
|       +-- stack.test.ts
|       +-- priority.test.ts
|       +-- mana.test.ts
|       +-- cardDatabase.test.ts
|       +-- typeGuards.test.ts
|
+-- package.json
+-- tsconfig.json
+-- jest.config.js
+-- app.json
```

---

## Technology Stack

| Layer | Technology | Version |
|-------|------------|---------|
| Platform | React Native | 0.81.5 |
| Build | Expo | 54.0.32 |
| Language | TypeScript | 5.9.2 |
| State | Zustand | 5.0.10 |
| Animation | Reanimated | 4.2.1 |
| Graphics | react-native-svg | 15.15.1 |
| Gestures | gesture-handler | 2.30.0 |
| Network | socket.io-client | 4.8.3 |
| Testing | Jest | 30.2.0 |
| Navigation | React Navigation | 7.1.28 |

---

## Animation System

```
+===========================================================================+
|                         ANIMATION PATTERNS                                 |
+===========================================================================+

SPRING ANIMATIONS (Reanimated):
+--------------------------------+
| withSpring(target, {           |
|   damping: 15,                 |
|   stiffness: 400,              |
| })                             |
+--------------------------------+
Used for: Button press, life changes, modal entrance

TIMING ANIMATIONS:
+--------------------------------+
| withTiming(target, {           |
|   duration: 250,               |
|   easing: Easing.out(Easing.quad)|
| })                             |
+--------------------------------+
Used for: Color transitions, opacity fades

SEQUENCES:
+--------------------------------+
| withSequence(                  |
|   withSpring(1.2),             |
|   withSpring(1.0)              |
| )                              |
+--------------------------------+
Used for: Bounce effects, emphasis

REPEATING:
+--------------------------------+
| withRepeat(                    |
|   withSequence(...),           |
|   -1,  // infinite             |
|   true // reverse              |
| )                              |
+--------------------------------+
Used for: Pulsing glows, breathing effects

COMPONENT ANIMATIONS:
+------------------------+---------------------------+
| Component              | Animation                 |
+------------------------+---------------------------+
| Button                 | Press: scale 0.96         |
| LifeCounter            | Change: 1.15x bounce      |
|                        | Low HP: color -> red      |
| PhaseIndicator         | Active: 1.2x pulse        |
| TurnIndicator          | Turn: 1.2x bounce         |
| PlayerAvatar           | Active: 1.05-1.15x pulse  |
| Modal                  | Enter: 0.9->1 scale+fade  |
| Toast                  | Enter: spring slide       |
| ZoneCounter            | Count: 1.3x bounce        |
+------------------------+---------------------------+
```

---

## Future Roadmap

```
PLANNED FEATURES (Placeholders in codebase):
+----------------------------------------------------------+
| Feature              | Directory    | Status              |
+----------------------------------------------------------+
| Multiplayer          | network/     | Socket.io ready     |
| AI Opponent          | ai/          | Empty               |
| Deck Builder         | deck/        | Empty               |
| Card Abilities       | cards/       | Framework only      |
| Visual Effects       | animations/  | Empty               |
| Sound Effects        | assets/sounds| Empty               |
| Persistence          | -            | Not implemented     |
+----------------------------------------------------------+
```

---

*Generated by Architecture Analysis - Magic: The Gathering Mobile App*
