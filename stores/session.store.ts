import { create } from 'zustand';
import type { Word, Exercise, ExerciseAngle } from '@/types';
import { DRILL_SIZE } from '@/constants/theme';

export type SessionPhase = 'exposure' | 'check' | 'drill' | 'result';

interface WordSessionState {
  wordId: string;
  phase: SessionPhase;
  checksCompleted: number;
  anglesUsed: ExerciseAngle[];
  errorTypes: string[];
  responses: Array<{ exerciseId: string; isCorrect: boolean; responseMs: number }>;
}

interface SessionState {
  sessionId: string;
  words: Word[];
  currentWordIndex: number;
  exercises: Exercise[];
  wordStates: Record<string, WordSessionState>;
  sessionStartedAt: number;
  isComplete: boolean;
  startSession: (words: Word[], exercises: Exercise[]) => void;
  recordResponse: (wordId: string, exerciseId: string, isCorrect: boolean, responseMs: number, angle: ExerciseAngle, errorType?: string) => void;
  advancePhase: (wordId: string, phase: SessionPhase) => void;
  completeSession: () => void;
  reset: () => void;
}

function newWordState(wordId: string): WordSessionState {
  return {
    wordId,
    phase: 'exposure',
    checksCompleted: 0,
    anglesUsed: [],
    errorTypes: [],
    responses: [],
  };
}

export const useSessionStore = create<SessionState>((set, get) => ({
  sessionId: '',
  words: [],
  currentWordIndex: 0,
  exercises: [],
  wordStates: {},
  sessionStartedAt: 0,
  isComplete: false,

  startSession: (words, exercises) => {
    const sessionId = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const wordStates: Record<string, WordSessionState> = {};
    for (const w of words) wordStates[w.id] = newWordState(w.id);
    set({ sessionId, words, exercises, wordStates, currentWordIndex: 0, sessionStartedAt: Date.now(), isComplete: false });
  },

  recordResponse: (wordId, exerciseId, isCorrect, responseMs, angle, errorType) => {
    set((s) => {
      const ws = s.wordStates[wordId];
      if (!ws) return s;
      return {
        wordStates: {
          ...s.wordStates,
          [wordId]: {
            ...ws,
            anglesUsed: [...ws.anglesUsed, angle],
            errorTypes: errorType ? [...ws.errorTypes, errorType] : ws.errorTypes,
            responses: [...ws.responses, { exerciseId, isCorrect, responseMs }],
          },
        },
      };
    });
  },

  advancePhase: (wordId, phase) => {
    set((s) => {
      const ws = s.wordStates[wordId];
      if (!ws) return s;
      const checksCompleted = phase === 'check' ? ws.checksCompleted + 1 : ws.checksCompleted;
      return {
        wordStates: { ...s.wordStates, [wordId]: { ...ws, phase, checksCompleted } },
      };
    });
  },

  completeSession: () => set({ isComplete: true }),

  reset: () => set({
    sessionId: '',
    words: [],
    currentWordIndex: 0,
    exercises: [],
    wordStates: {},
    sessionStartedAt: 0,
    isComplete: false,
  }),
}));
