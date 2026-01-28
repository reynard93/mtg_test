import { Phase, Step } from '../types/game';
import {
  PHASES,
  STEPS,
  PHASE_NAMES,
  STEP_NAMES,
  getNextPhase,
  getNextStep,
  hasSteps,
  isSorcerySpeed,
} from '../engine/phases';

describe('Phase constants', () => {
  it('should have all 5 phases in correct order', () => {
    expect(PHASES).toEqual([
      Phase.Beginning,
      Phase.PrecombatMain,
      Phase.Combat,
      Phase.PostcombatMain,
      Phase.Ending,
    ]);
  });

  it('should have names for all phases', () => {
    expect(PHASE_NAMES[Phase.Beginning]).toBe('Beginning');
    expect(PHASE_NAMES[Phase.PrecombatMain]).toBe('First Main');
    expect(PHASE_NAMES[Phase.Combat]).toBe('Combat');
    expect(PHASE_NAMES[Phase.PostcombatMain]).toBe('Second Main');
    expect(PHASE_NAMES[Phase.Ending]).toBe('Ending');
  });
});

describe('Step constants', () => {
  it('should have correct steps for Beginning phase', () => {
    expect(STEPS[Phase.Beginning]).toEqual([
      Step.Untap,
      Step.Upkeep,
      Step.Draw,
    ]);
  });

  it('should have no steps for Main phases', () => {
    expect(STEPS[Phase.PrecombatMain]).toEqual([]);
    expect(STEPS[Phase.PostcombatMain]).toEqual([]);
  });

  it('should have correct steps for Combat phase', () => {
    expect(STEPS[Phase.Combat]).toEqual([
      Step.BeginCombat,
      Step.DeclareAttackers,
      Step.DeclareBlockers,
      Step.CombatDamage,
      Step.EndCombat,
    ]);
  });

  it('should have correct steps for Ending phase', () => {
    expect(STEPS[Phase.Ending]).toEqual([
      Step.EndStep,
      Step.Cleanup,
    ]);
  });

  it('should have names for all steps including FirstStrikeDamage', () => {
    expect(STEP_NAMES[Step.Untap]).toBe('Untap');
    expect(STEP_NAMES[Step.Upkeep]).toBe('Upkeep');
    expect(STEP_NAMES[Step.Draw]).toBe('Draw');
    expect(STEP_NAMES[Step.BeginCombat]).toBe('Begin Combat');
    expect(STEP_NAMES[Step.DeclareAttackers]).toBe('Declare Attackers');
    expect(STEP_NAMES[Step.DeclareBlockers]).toBe('Declare Blockers');
    expect(STEP_NAMES[Step.FirstStrikeDamage]).toBe('First Strike Damage');
    expect(STEP_NAMES[Step.CombatDamage]).toBe('Combat Damage');
    expect(STEP_NAMES[Step.EndCombat]).toBe('End Combat');
    expect(STEP_NAMES[Step.EndStep]).toBe('End Step');
    expect(STEP_NAMES[Step.Cleanup]).toBe('Cleanup');
  });
});

describe('getNextPhase', () => {
  it('should return next phase in order', () => {
    expect(getNextPhase(Phase.Beginning)).toBe(Phase.PrecombatMain);
    expect(getNextPhase(Phase.PrecombatMain)).toBe(Phase.Combat);
    expect(getNextPhase(Phase.Combat)).toBe(Phase.PostcombatMain);
    expect(getNextPhase(Phase.PostcombatMain)).toBe(Phase.Ending);
  });

  it('should wrap around from Ending to Beginning', () => {
    expect(getNextPhase(Phase.Ending)).toBe(Phase.Beginning);
  });
});

describe('getNextStep', () => {
  it('should return first step when current is null', () => {
    expect(getNextStep(Phase.Beginning, null)).toBe(Step.Untap);
    expect(getNextStep(Phase.Combat, null)).toBe(Step.BeginCombat);
    expect(getNextStep(Phase.Ending, null)).toBe(Step.EndStep);
  });

  it('should return null for phases without steps', () => {
    expect(getNextStep(Phase.PrecombatMain, null)).toBeNull();
    expect(getNextStep(Phase.PostcombatMain, null)).toBeNull();
  });

  it('should return next step within phase', () => {
    expect(getNextStep(Phase.Beginning, Step.Untap)).toBe(Step.Upkeep);
    expect(getNextStep(Phase.Beginning, Step.Upkeep)).toBe(Step.Draw);
    expect(getNextStep(Phase.Combat, Step.BeginCombat)).toBe(Step.DeclareAttackers);
  });

  it('should return null at end of phase', () => {
    expect(getNextStep(Phase.Beginning, Step.Draw)).toBeNull();
    expect(getNextStep(Phase.Combat, Step.EndCombat)).toBeNull();
    expect(getNextStep(Phase.Ending, Step.Cleanup)).toBeNull();
  });

  it('should return null for step not in phase', () => {
    expect(getNextStep(Phase.Beginning, Step.BeginCombat)).toBeNull();
  });
});

describe('hasSteps', () => {
  it('should return true for phases with steps', () => {
    expect(hasSteps(Phase.Beginning)).toBe(true);
    expect(hasSteps(Phase.Combat)).toBe(true);
    expect(hasSteps(Phase.Ending)).toBe(true);
  });

  it('should return false for main phases', () => {
    expect(hasSteps(Phase.PrecombatMain)).toBe(false);
    expect(hasSteps(Phase.PostcombatMain)).toBe(false);
  });
});

describe('isSorcerySpeed', () => {
  it('should return true during main phases with no step', () => {
    expect(isSorcerySpeed(Phase.PrecombatMain, null)).toBe(true);
    expect(isSorcerySpeed(Phase.PostcombatMain, null)).toBe(true);
  });

  it('should return false during other phases', () => {
    expect(isSorcerySpeed(Phase.Beginning, Step.Draw)).toBe(false);
    expect(isSorcerySpeed(Phase.Combat, Step.DeclareAttackers)).toBe(false);
    expect(isSorcerySpeed(Phase.Ending, Step.EndStep)).toBe(false);
  });

  it('should return false during main phase with a step (edge case)', () => {
    // Main phases don't have steps normally, but testing the logic
    expect(isSorcerySpeed(Phase.PrecombatMain, Step.Untap)).toBe(false);
  });
});
