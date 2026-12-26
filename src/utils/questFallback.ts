import { APPROVED_EXERCISES } from '../data/exerciseLibrary';
import type { Exercise, QuestGeneratorInput, WorkoutQuest } from '../types';

export function buildRuleBasedQuest(
  input: QuestGeneratorInput,
  reason?: string
): WorkoutQuest {
  // Filter approved exercises by location
  const pool = APPROVED_EXERCISES.filter((ex) => {
    if (input.location === 'home') {
      return ex.location === 'home' || ex.location === 'both';
    }
    return ex.location === 'gym' || ex.location === 'both';
  });

  // Sort deterministically: match goal, calm/low intensity if nervous or low energy
  const scored = [...pool].sort((a, b) => {
    let scoreA = 0;
    let scoreB = 0;
    if (a.goals.includes(input.goal)) scoreA += 3;
    if (b.goals.includes(input.goal)) scoreB += 3;
    if (input.energy === 'low' || input.confidence === 'nervous') {
      if (a.intensity === 'low') scoreA += 3;
      if (b.intensity === 'low') scoreB += 3;
    } else if (input.energy === 'high' && input.experience === 'intermediate') {
      if (a.intensity === 'moderate') scoreA += 2;
      if (b.intensity === 'moderate') scoreB += 2;
    }
    if (input.location === 'gym' && input.confidence === 'comfortable' && a.location === 'gym') {
      scoreA += 1;
    }
    if (input.location === 'gym' && input.confidence === 'comfortable' && b.location === 'gym') {
      scoreB += 1;
    }
    return scoreB - scoreA;
  });

  const targetCount = input.durationMinutes === 10 ? 2 : input.durationMinutes === 20 ? 3 : 4;
  const picked = scored.slice(0, targetCount);

  const setsBase =
    input.energy === 'low'
      ? 2
      : input.experience === 'intermediate' && input.durationMinutes >= 20
        ? 3
        : 2;
  const restBonus = input.energy === 'low' || input.confidence === 'nervous' ? 15 : 0;

  const exercises: Exercise[] = picked.map((ex) => {
    const sets = Math.min(4, Math.max(2, setsBase + (input.durationMinutes === 30 && input.energy === 'high' ? 1 : 0)));
    return {
      id: ex.id,
      name: ex.name,
      target: ex.target,
      sets,
      reps: input.energy === 'low' ? '8–10 calm reps' : ex.reps,
      restSeconds: Math.min(90, ex.restSeconds + restBonus),
      instructions: ex.instructions,
      commonMistakes: ex.commonMistakes,
      easierAlternative: ex.easierAlternative,
      safetyTip: ex.safetyTip,
      diagramKey: ex.diagramKey,
    };
  });

  const prefix =
    input.energy === 'low'
      ? 'Gentle'
      : input.confidence === 'nervous'
        ? 'Calm'
        : input.experience === 'intermediate'
          ? 'Forged'
          : 'Rising';

  const core =
    input.goal === 'strength'
      ? 'Iron Vow'
      : input.goal === 'consistency'
        ? 'Lantern Path'
        : 'Trailblazer';

  const place = input.location === 'home' ? 'Sanctuary' : 'Hall';

  return {
    id: `fallback-${Date.now()}`,
    title: `${prefix} ${core} ${place}`,
    subtitle:
      input.confidence === 'nervous'
        ? 'A low-pressure session built to help you move calmly and build trust with your space.'
        : input.energy === 'low'
          ? 'Light, steady movements designed to wake up your body without draining you.'
          : input.goal === 'strength'
            ? 'Focused reps to build dependable strength one controlled set at a time.'
            : 'Balanced full-body work matched to your available time and energy.',
    category: input.durationMinutes === 10 ? 'quick' : input.location === 'home' ? 'bodyweight' : 'gym',
    difficulty:
      input.energy === 'low' || input.confidence === 'nervous'
        ? 'Easy'
        : input.experience === 'intermediate'
          ? 'Steady'
          : 'Beginner',
    durationMinutes: input.durationMinutes,
    xpReward: 100,
    bossDamage: 100,
    equipment: input.location === 'home' ? 'Bodyweight & floor mat' : 'Beginner gym stations & dumbbells',
    exercises,
    source: 'fallback',
    sourceNote: reason || 'Rule-based fallback generated locally from the approved exercise library.',
  };
}
