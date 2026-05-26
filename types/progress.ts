import type { ExerciseAngle } from './exercise';

export interface UserWordProgress {
  id: string;
  user_id: string;
  word_id: string;
  ease_factor: number;
  interval_days: number;
  repetitions: number;
  comprehension_score: number;
  angles_correct: ExerciseAngle[];
  last_response_ms: number;
  next_review_at: string;
  created_at: string;
  updated_at: string;
}

export interface UserResponse {
  id: string;
  user_id: string;
  exercise_id: string;
  word_id: string;
  is_correct: boolean;
  response_ms: number;
  error_type: string | null;
  session_id: string;
  created_at: string;
}

export interface UserProfile {
  user_id: string;
  daily_goal_min: number;
  streak_days: number;
  total_words: number;
  last_session_at: string | null;
  notifications_on: boolean;
}

export interface SM2Input {
  ease_factor: number;
  interval_days: number;
  repetitions: number;
  quality: 0 | 1 | 2 | 3 | 4 | 5;
}

export interface SM2Output {
  ease_factor: number;
  interval_days: number;
  repetitions: number;
  next_review_at: Date;
}
