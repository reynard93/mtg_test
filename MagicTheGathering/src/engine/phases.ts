import { Phase, Step } from '../types';

export const PHASES: Phase[] = [
  Phase.Beginning,
  Phase.PrecombatMain,
  Phase.Combat,
  Phase.PostcombatMain,
  Phase.Ending,
];

export const STEPS: Record<Phase, Step[]> = {
  [Phase.Beginning]: [Step.Untap, Step.Upkeep, Step.Draw],
  [Phase.PrecombatMain]: [],
  [Phase.Combat]: [
    Step.BeginCombat,
    Step.DeclareAttackers,
    Step.DeclareBlockers,
    Step.CombatDamage,
    Step.EndCombat,
  ],
  [Phase.PostcombatMain]: [],
  [Phase.Ending]: [Step.EndStep, Step.Cleanup],
};

export const PHASE_NAMES: Record<Phase, string> = {
  [Phase.Beginning]: 'Beginning',
  [Phase.PrecombatMain]: 'First Main',
  [Phase.Combat]: 'Combat',
  [Phase.PostcombatMain]: 'Second Main',
  [Phase.Ending]: 'Ending',
};

export const STEP_NAMES: Record<Step, string> = {
  [Step.Untap]: 'Untap',
  [Step.Upkeep]: 'Upkeep',
  [Step.Draw]: 'Draw',
  [Step.BeginCombat]: 'Begin Combat',
  [Step.DeclareAttackers]: 'Declare Attackers',
  [Step.DeclareBlockers]: 'Declare Blockers',
  [Step.FirstStrikeDamage]: 'First Strike Damage',
  [Step.CombatDamage]: 'Combat Damage',
  [Step.EndCombat]: 'End Combat',
  [Step.EndStep]: 'End Step',
  [Step.Cleanup]: 'Cleanup',
};

export function getNextPhase(current: Phase): Phase {
  const index = PHASES.indexOf(current);
  return PHASES[(index + 1) % PHASES.length];
}

export function getNextStep(phase: Phase, currentStep: Step | null): Step | null {
  const steps = STEPS[phase];
  if (steps.length === 0) return null;
  if (currentStep === null) return steps[0];
  
  const index = steps.indexOf(currentStep);
  if (index === -1 || index === steps.length - 1) return null;
  return steps[index + 1];
}

export function hasSteps(phase: Phase): boolean {
  return STEPS[phase].length > 0;
}

export function isSorcerySpeed(phase: Phase, step: Step | null): boolean {
  return (
    (phase === Phase.PrecombatMain || phase === Phase.PostcombatMain) &&
    step === null
  );
}
