import type { ExerciseAngle } from '@/types';
import { COMPREHENSION_THRESHOLD, FAST_RESPONSE_MS } from '@/constants/theme';

interface ComprehensionInput {
  angles_correct: ExerciseAngle[];
  avg_response_ms: number;
  survived_distractors: boolean;
}

/**
 * Calculates comprehension score 0-100.
 * Weighted: angle variety (50%), speed (30%), distractor resistance (20%).
 */
export function calculateComprehensionScore(input: ComprehensionInput): number {
  const uniqueAngles = new Set(input.angles_correct).size;
  const angleScore = Math.min(uniqueAngles / 5, 1) * 50;

  const speedScore = input.avg_response_ms < FAST_RESPONSE_MS
    ? 30
    : Math.max(0, 30 - ((input.avg_response_ms - FAST_RESPONSE_MS) / 1000) * 5);

  const distractorScore = input.survived_distractors ? 20 : 0;

  return Math.round(angleScore + speedScore + distractorScore);
}

export function isWordComprehended(score: number): boolean {
  return score >= COMPREHENSION_THRESHOLD;
}
