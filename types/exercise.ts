export type ExerciseAngle = 1 | 2 | 3 | 4 | 5;
export type ExerciseType = 'flashcard' | 'multichoice' | 'fillblank' | 'dialog';

export interface MultiChoiceContent {
  question: string;
  image_url?: string;
  audio_url?: string;
  options: string[];
  correct_index: number;
}

export interface FillBlankContent {
  sentence: string;
  blank_position: number;
  options: string[];
  correct_index: number;
  translation: string;
}

export interface DialogContent {
  context: string;
  npc_name: string;
  npc_line: string;
  options: string[];
  correct_index: number;
  reaction_correct: string;
  reaction_wrong: string;
}

export interface FlashCardContent {
  word: string;
  translation: string;
  image_url?: string;
  audio_url?: string;
  example_sentence?: string;
}

export type ExerciseContent =
  | MultiChoiceContent
  | FillBlankContent
  | DialogContent
  | FlashCardContent;

export interface Exercise {
  id: string;
  word_id: string;
  angle: ExerciseAngle;
  type: ExerciseType;
  content: ExerciseContent;
  difficulty: 1 | 2 | 3;
}
