import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, SafeAreaView, ActivityIndicator } from 'react-native';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/stores/auth.store';
import { useProgressStore } from '@/stores/progress.store';
import { Colors } from '@/constants/colors';
import { Spacing, FontSize, FontWeight, Radius } from '@/constants/theme';
import { Card } from '@/components/ui/Card';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { COMPREHENSION_THRESHOLD } from '@/constants/theme';
import type { Word } from '@/types';

export default function ProgressScreen() {
  const { user } = useAuthStore();
  const { wordProgress } = useProgressStore();
  const [words, setWords] = useState<Word[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    loadWords();
  }, [user]);

  const loadWords = async () => {
    const wordIds = Object.keys(wordProgress);
    if (wordIds.length === 0) { setLoading(false); return; }
    const { data } = await supabase.from('words').select('*').in('id', wordIds);
    setWords(data ?? []);
    setLoading(false);
  };

  const comprehended = words.filter((w) => (wordProgress[w.id]?.comprehension_score ?? 0) >= COMPREHENSION_THRESHOLD);
  const inProgress = words.filter((w) => {
    const s = wordProgress[w.id]?.comprehension_score ?? 0;
    return s > 0 && s < COMPREHENSION_THRESHOLD;
  });

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Meu Progresso</Text>

        <View style={styles.statsRow}>
          <Card style={styles.statCard}>
            <Text style={styles.statNum}>{words.length}</Text>
            <Text style={styles.statLabel}>Palavras estudadas</Text>
          </Card>
          <Card style={styles.statCard}>
            <Text style={[styles.statNum, { color: Colors.success }]}>{comprehended.length}</Text>
            <Text style={styles.statLabel}>Compreendidas</Text>
          </Card>
          <Card style={styles.statCard}>
            <Text style={[styles.statNum, { color: Colors.warning }]}>{inProgress.length}</Text>
            <Text style={styles.statLabel}>Em progresso</Text>
          </Card>
        </View>

        {loading ? (
          <ActivityIndicator color={Colors.primary} style={{ marginTop: Spacing.xl }} />
        ) : (
          <>
            {comprehended.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>✅ Compreendidas</Text>
                {comprehended.map((w) => <WordRow key={w.id} word={w} score={wordProgress[w.id]?.comprehension_score ?? 0} />)}
              </View>
            )}
            {inProgress.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>📈 Em progresso</Text>
                {inProgress.map((w) => <WordRow key={w.id} word={w} score={wordProgress[w.id]?.comprehension_score ?? 0} />)}
              </View>
            )}
            {words.length === 0 && (
              <Text style={styles.empty}>Nenhuma palavra estudada ainda. Comece uma sessão!</Text>
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function WordRow({ word, score }: { word: Word; score: number }) {
  return (
    <Card style={styles.wordRow}>
      <View style={styles.wordRowTop}>
        <Text style={styles.wordText}>{word.word}</Text>
        <Text style={styles.scoreText}>{score}%</Text>
      </View>
      <Text style={styles.translationText}>{word.translation_pt}</Text>
      <ProgressBar progress={score / 100} height={5} color={score >= COMPREHENSION_THRESHOLD ? Colors.success : Colors.warning} />
    </Card>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.lg, gap: Spacing.lg, paddingBottom: Spacing.xxl },
  title: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, color: Colors.primary },
  statsRow: { flexDirection: 'row', gap: Spacing.sm },
  statCard: { flex: 1, alignItems: 'center', gap: 4 },
  statNum: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, color: Colors.primary },
  statLabel: { fontSize: FontSize.xs, color: Colors.textMuted, textAlign: 'center' },
  section: { gap: Spacing.sm },
  sectionTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.semibold, color: Colors.text },
  wordRow: { gap: Spacing.xs },
  wordRowTop: { flexDirection: 'row', justifyContent: 'space-between' },
  wordText: { fontSize: FontSize.md, fontWeight: FontWeight.bold, color: Colors.primary },
  scoreText: { fontSize: FontSize.md, fontWeight: FontWeight.semibold, color: Colors.accent },
  translationText: { fontSize: FontSize.sm, color: Colors.textSecondary },
  empty: { textAlign: 'center', color: Colors.textMuted, fontSize: FontSize.md, marginTop: Spacing.xl },
});
