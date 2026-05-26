import type { Exercise, ExerciseAngle, UserWordProgress } from '@/types';

/**
 * Selects the next exercise angle for a word, avoiding repetition within a session.
 * Prioritizes angles the user hasn't yet demonstrated mastery on.
 */
export function selectNextAngle(
  progress: Pick<UserWordProgress, 'angles_correct'>,
  usedAnglesThisSession: ExerciseAngle[],
): ExerciseAngle {
  const allAngles: ExerciseAngle[] = [1, 2, 3, 4, 5];
  const masteredAngles = new Set(progress.angles_correct);
  const usedThisSession = new Set(usedAnglesThisSession);

  const candidates = allAngles.filter(
    (a) => !masteredAngles.has(a) && !usedThisSession.has(a),
  );

  if (candidates.length > 0) {
    return candidates[Math.floor(Math.random() * candidates.length)];
  }

  // All unmastered angles used this session — pick from any unused
  const fallback = allAngles.filter((a) => !usedThisSession.has(a));
  if (fallback.length > 0) {
    return fallback[Math.floor(Math.random() * fallback.length)];
  }

  // All angles used — pick random
  return allAngles[Math.floor(Math.random() * allAngles.length)];
}

/**
 * Picks drill exercises for a word after an error.
 * Returns up to drillCount exercises from unused angles.
 */
export function selectDrillExercises(
  exercises: Exercise[],
  wordId: string,
  usedAnglesThisSession: ExerciseAngle[],
  drillCount: number,
): Exercise[] {
  const usedSet = new Set(usedAnglesThisSession);
  const eligible = exercises.filter(
    (e) => e.word_id === wordId && !usedSet.has(e.angle),
  );

  const shuffled = eligible.sort(() => Math.random() - 0.5);
  return shuffled.slice(0, drillCount);
}

/**
 * Determines if a session should trigger a grammar mini-lesson based on error tags.
 * Returns the grammar tag most frequently associated with errors, or null.
 */
export function detectGrammarTrigger(errorTypes: string[]): string | null {
  if (errorTypes.length < 2) return null;

  const freq: Record<string, number> = {};
  for (const t of errorTypes) {
    freq[t] = (freq[t] ?? 0) + 1;
  }

  const [topTag, count] = Object.entries(freq).sort((a, b) => b[1] - a[1])[0];
  return count >= 2 ? topTag : null;
}
