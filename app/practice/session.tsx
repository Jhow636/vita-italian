import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, SafeAreaView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/stores/auth.store';
import { useSessionStore } from '@/stores/session.store';
import { useProgressStore } from '@/stores/progress.store';
import { sm2, responseToQuality, defaultSM2 } from '@/lib/sm2';
import { selectNextAngle, selectDrillExercises } from '@/lib/adaptive';
import { calculateComprehensionScore } from '@/lib/comprehension';
import { Colors } from '@/constants/colors';
import { Spacing, FontSize, FontWeight, Radius, DRILL_SIZE } from '@/constants/theme';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { FlashCard } from '@/components/exercises/FlashCard';
import { MultiChoice } from '@/components/exercises/MultiChoice';
import { BuildSentence } from '@/components/exercises/BuildSentence';
import { MiniDialog } from '@/components/exercises/MiniDialog';
import type { Word, Exercise, ExerciseAngle, FlashCardContent, MultiChoiceContent, FillBlankContent, DialogContent } from '@/types';

const SESSION_WORD_COUNT = 5;

export default function SessionScreen() {
  const { user } = useAuthStore();
  const { dueWords } = useProgressStore();
  const { startSession, words, exercises, currentWordIndex, wordStates, sessionId, recordResponse, advancePhase, completeSession } = useSessionStore();
  const [loading, setLoading] = useState(true);
  const [currentExercise, setCurrentExercise] = useState<Exercise | null>(null);

  useEffect(() => {
    if (!user) return;
    loadSession();
  }, [user]);

  const loadSession = async () => {
    const wordIds = dueWords.slice(0, SESSION_WORD_COUNT);

    let fetchedWords: Word[] = [];
    if (wordIds.length > 0) {
      const { data } = await supabase.from('words').select('*').in('id', wordIds);
      fetchedWords = data ?? [];
    }

    if (fetchedWords.length < SESSION_WORD_COUNT) {
      const existing = fetchedWords.map((w) => w.id);
      const { data: newWords } = await supabase
        .from('words')
        .select('*')
        .not('id', 'in', `(${existing.join(',') || 'null'})`)
        .eq('cefr_level', 'A1')
        .limit(SESSION_WORD_COUNT - fetchedWords.length);
      fetchedWords = [...fetchedWords, ...(newWords ?? [])];
    }

    const wordIds2 = fetchedWords.map((w) => w.id);
    const { data: exData } = await supabase.from('exercises').select('*').in('word_id', wordIds2);

    startSession(fetchedWords, exData ?? []);
    setLoading(false);
  };

  useEffect(() => {
    if (words.length === 0) return;
    if (currentWordIndex >= words.length) {
      completeSession();
      router.replace('/practice/result');
      return;
    }
    const word = words[currentWordIndex];
    const state = wordStates[word.id];
    if (!state) return;

    if (state.phase === 'exposure') {
      setCurrentExercise(null);
    } else {
      const angle = selectNextAngle(
        { angles_correct: state.anglesUsed.filter((_, i) => state.responses[i]?.isCorrect) as ExerciseAngle[] },
        state.anglesUsed,
      );
      const available = exercises.filter((e) => e.word_id === word.id && e.angle === angle);
      if (available.length > 0) {
        setCurrentExercise(available[Math.floor(Math.random() * available.length)]);
      }
    }
  }, [words, currentWordIndex, wordStates]);

  const handleExposureContinue = () => {
    const word = words[currentWordIndex];
    advancePhase(word.id, 'check');
  };

  const handleAnswer = async (isCorrect: boolean, responseMs: number) => {
    if (!user || !currentExercise) return;
    const word = words[currentWordIndex];
    const state = wordStates[word.id];
    if (!state) return;

    recordResponse(word.id, currentExercise.id, isCorrect, responseMs, currentExercise.angle);

    await supabase.from('user_responses').insert({
      user_id: user.id,
      exercise_id: currentExercise.id,
      word_id: word.id,
      is_correct: isCorrect,
      response_ms: responseMs,
      session_id: sessionId,
    });

    const checks = state.checksCompleted + 1;
    const correctAngles = isCorrect
      ? ([...state.anglesUsed, currentExercise.angle] as ExerciseAngle[])
      : state.anglesUsed.filter((_, i) => state.responses[i]?.isCorrect) as ExerciseAngle[];

    const score = calculateComprehensionScore({
      angles_correct: correctAngles,
      avg_response_ms: responseMs,
      survived_distractors: isCorrect,
    });

    const quality = responseToQuality(isCorrect, responseMs);
    const { data: existingProgress } = await supabase
      .from('user_word_progress')
      .select('*')
      .eq('user_id', user.id)
      .eq('word_id', word.id)
      .single();

    const prev = existingProgress ?? { ...defaultSM2(), angles_correct: [], comprehension_score: 0, last_response_ms: responseMs };
    const sm2Result = sm2({ ease_factor: prev.ease_factor, interval_days: prev.interval_days, repetitions: prev.repetitions, quality });

    await supabase.from('user_word_progress').upsert({
      user_id: user.id,
      word_id: word.id,
      ease_factor: sm2Result.ease_factor,
      interval_days: sm2Result.interval_days,
      repetitions: sm2Result.repetitions,
      comprehension_score: score,
      angles_correct: correctAngles,
      last_response_ms: responseMs,
      next_review_at: sm2Result.next_review_at.toISOString(),
      updated_at: new Date().toISOString(),
    }, { onConflict: 'user_id,word_id' });

    if (!isCorrect && checks <= 2) {
      advancePhase(word.id, 'drill');
    } else if (checks >= 2 || (isCorrect && checks >= 1)) {
      useSessionStore.setState((s) => ({ currentWordIndex: s.currentWordIndex + 1 }));
    } else {
      advancePhase(word.id, 'check');
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.center}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.loadingText}>Preparando sua sessão...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (words.length === 0) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.center}>
          <Text style={styles.emptyText}>Nenhuma palavra disponível no momento.</Text>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Text style={styles.backBtnText}>Voltar</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const word = words[currentWordIndex];
  if (!word) return null;
  const state = wordStates[word.id];

  const progress = currentWordIndex / words.length;

  const exposureContent: FlashCardContent = {
    word: word.word,
    translation: word.translation_pt,
    image_url: word.image_url ?? undefined,
    audio_url: word.audio_url ?? undefined,
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn}>
          <Text style={styles.closeBtnText}>✕</Text>
        </TouchableOpacity>
        <View style={styles.progressContainer}>
          <ProgressBar progress={progress} />
        </View>
        <Text style={styles.counter}>{currentWordIndex + 1}/{words.length}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {state?.phase === 'exposure' ? (
          <>
            <Text style={styles.phaseLabel}>Nova palavra</Text>
            <FlashCard content={exposureContent} onContinue={handleExposureContinue} />
          </>
        ) : currentExercise ? (
          <>
            <Text style={styles.phaseLabel}>
              {state?.phase === 'drill' ? '💪 Drill' : `Check ${(state?.checksCompleted ?? 0) + 1}`}
            </Text>
            <ExerciseRenderer exercise={currentExercise} onAnswer={handleAnswer} />
          </>
        ) : (
          <ActivityIndicator color={Colors.primary} />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function ExerciseRenderer({ exercise, onAnswer }: { exercise: Exercise; onAnswer: (c: boolean, ms: number) => void }) {
  switch (exercise.type) {
    case 'multichoice':
      return <MultiChoice content={exercise.content as MultiChoiceContent} onAnswer={onAnswer} />;
    case 'fillblank':
      return <BuildSentence content={exercise.content as FillBlankContent} onAnswer={onAnswer} />;
    case 'dialog':
      return <MiniDialog content={exercise.content as DialogContent} onAnswer={onAnswer} />;
    default:
      return null;
  }
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, gap: Spacing.md },
  closeBtn: { padding: 4 },
  closeBtnText: { fontSize: FontSize.lg, color: Colors.textSecondary },
  progressContainer: { flex: 1 },
  counter: { fontSize: FontSize.sm, color: Colors.textSecondary, fontWeight: FontWeight.medium },
  content: { padding: Spacing.lg, paddingBottom: Spacing.xxl },
  phaseLabel: { fontSize: FontSize.sm, color: Colors.textMuted, textAlign: 'center', marginBottom: Spacing.md, fontWeight: FontWeight.semibold, textTransform: 'uppercase', letterSpacing: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.md },
  loadingText: { fontSize: FontSize.md, color: Colors.textSecondary },
  emptyText: { fontSize: FontSize.md, color: Colors.textSecondary, textAlign: 'center' },
  backBtn: { backgroundColor: Colors.primary, paddingVertical: Spacing.md, paddingHorizontal: Spacing.xl, borderRadius: Radius.md },
  backBtnText: { color: Colors.white, fontWeight: FontWeight.semibold },
});
