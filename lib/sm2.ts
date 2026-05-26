import type { SM2Input, SM2Output } from '@/types';

const MIN_EASE_FACTOR = 1.3;

/**
 * SM-2 spaced repetition algorithm.
 * quality 0-2 = incorrect (answer recalled but wrong), 3-5 = correct.
 * quality 5 = perfect, 4 = correct with hesitation, 3 = correct but difficult.
 */
export function sm2(input: SM2Input): SM2Output {
  const { quality } = input;
  let { ease_factor, interval_days, repetitions } = input;

  if (quality < 3) {
    repetitions = 0;
    interval_days = 1;
  } else {
    if (repetitions === 0) {
      interval_days = 1;
    } else if (repetitions === 1) {
      interval_days = 6;
    } else {
      interval_days = Math.round(interval_days * ease_factor);
    }
    repetitions += 1;
  }

  ease_factor = ease_factor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
  if (ease_factor < MIN_EASE_FACTOR) ease_factor = MIN_EASE_FACTOR;

  const next_review_at = new Date();
  next_review_at.setDate(next_review_at.getDate() + interval_days);

  return { ease_factor, interval_days, repetitions, next_review_at };
}

/**
 * Converts response accuracy and time to SM-2 quality (0-5).
 * is_correct + fast response → 5, is_correct + slow → 3, wrong → 1.
 */
export function responseToQuality(is_correct: boolean, response_ms: number): SM2Input['quality'] {
  if (!is_correct) return 1;
  if (response_ms < 1500) return 5;
  if (response_ms < 3000) return 4;
  return 3;
}

export function defaultSM2(): Pick<SM2Output, 'ease_factor' | 'interval_days' | 'repetitions'> {
  return { ease_factor: 2.5, interval_days: 0, repetitions: 0 };
}
