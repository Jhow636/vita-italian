import { create } from 'zustand';
import type { UserWordProgress, UserProfile } from '@/types';
import { supabase } from '@/lib/supabase';

interface ProgressState {
  wordProgress: Record<string, UserWordProgress>;
  profile: UserProfile | null;
  dueWords: string[];
  loading: boolean;
  fetchProgress: (userId: string) => Promise<void>;
  upsertWordProgress: (progress: Partial<UserWordProgress> & { user_id: string; word_id: string }) => Promise<void>;
  fetchDueWords: (userId: string) => Promise<void>;
}

export const useProgressStore = create<ProgressState>((set, get) => ({
  wordProgress: {},
  profile: null,
  dueWords: [],
  loading: false,

  fetchProgress: async (userId) => {
    set({ loading: true });
    const { data } = await supabase
      .from('user_word_progress')
      .select('*')
      .eq('user_id', userId);

    const map: Record<string, UserWordProgress> = {};
    for (const p of data ?? []) map[p.word_id] = p;
    set({ wordProgress: map, loading: false });
  },

  upsertWordProgress: async (progress) => {
    const { data } = await supabase
      .from('user_word_progress')
      .upsert({ ...progress, updated_at: new Date().toISOString() }, { onConflict: 'user_id,word_id' })
      .select()
      .single();

    if (data) {
      set((s) => ({
        wordProgress: { ...s.wordProgress, [data.word_id]: data },
      }));
    }
  },

  fetchDueWords: async (userId) => {
    const now = new Date().toISOString();
    const { data } = await supabase
      .from('user_word_progress')
      .select('word_id')
      .eq('user_id', userId)
      .lte('next_review_at', now);

    set({ dueWords: (data ?? []).map((r) => r.word_id) });
  },
}));
