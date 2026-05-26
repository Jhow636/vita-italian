import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, SafeAreaView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/stores/auth.store';
import { useProgressStore } from '@/stores/progress.store';
import { Colors } from '@/constants/colors';
import { Spacing, FontSize, FontWeight, Radius, Shadow } from '@/constants/theme';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ProgressBar } from '@/components/ui/ProgressBar';
import type { Word } from '@/types';

interface DueWordCardProps {
  word: Word;
  comprehensionScore: number;
}

function DueWordCard({ word, comprehensionScore }: DueWordCardProps) {
  return (
    <Card style={styles.wordCard} elevated>
      <View style={styles.wordCardRow}>
        <View>
          <Text style={styles.wordText}>{word.word}</Text>
          <Text style={styles.translationText}>{word.translation_pt}</Text>
        </View>
        <View style={styles.scoreContainer}>
          <Text style={styles.scoreLabel}>Domínio</Text>
          <Text style={styles.scoreValue}>{comprehensionScore}%</Text>
        </View>
      </View>
      <ProgressBar progress={comprehensionScore / 100} height={6} />
    </Card>
  );
}

export default function HomeScreen() {
  const { user } = useAuthStore();
  const { dueWords, wordProgress, fetchDueWords, fetchProgress } = useProgressStore();
  const [dueWordData, setDueWordData] = useState<Word[]>([]);
  const [loading, setLoading] = useState(true);
  const [streakDays, setStreakDays] = useState(0);

  useEffect(() => {
    if (!user) return;
    loadData();
  }, [user]);

  const loadData = async () => {
    if (!user) return;
    setLoading(true);
    await Promise.all([fetchDueWords(user.id), fetchProgress(user.id)]);

    const { data: profile } = await supabase
      .from('user_profiles')
      .select('streak_days')
      .eq('user_id', user.id)
      .single();
    if (profile) setStreakDays(profile.streak_days);

    if (dueWords.length > 0) {
      const { data: words } = await supabase
        .from('words')
        .select('*')
        .in('id', dueWords.slice(0, 10));
      setDueWordData(words ?? []);
    }
    setLoading(false);
  };

  const startSession = () => {
    router.push('/practice/session');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.topBar}>
          <View>
            <Text style={styles.greeting}>Ciao! 👋</Text>
            <Text style={styles.subGreeting}>Pronto para praticar?</Text>
          </View>
          <View style={styles.streak}>
            <Text style={styles.streakIcon}>🔥</Text>
            <Text style={styles.streakNum}>{streakDays}</Text>
          </View>
        </View>

        <Card style={styles.startCard} elevated>
          <Text style={styles.startTitle}>
            {dueWords.length > 0
              ? `${dueWords.length} palavra${dueWords.length > 1 ? 's' : ''} para revisar`
              : 'Nenhuma revisão pendente'}
          </Text>
          <Text style={styles.startSub}>
            {dueWords.length > 0
              ? 'O sistema adaptativo está pronto para você.'
              : 'Você está em dia! Volte amanhã.'}
          </Text>
          <Button
            label={dueWords.length > 0 ? 'Iniciar Sessão' : 'Praticar Novas Palavras'}
            onPress={startSession}
            size="lg"
            style={styles.startBtn}
          />
        </Card>

        {loading ? (
          <ActivityIndicator color={Colors.primary} style={{ marginTop: Spacing.xl }} />
        ) : dueWordData.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Para revisar hoje</Text>
            {dueWordData.map((word) => (
              <DueWordCard
                key={word.id}
                word={word}
                comprehensionScore={wordProgress[word.id]?.comprehension_score ?? 0}
              />
            ))}
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.lg, gap: Spacing.lg, paddingBottom: Spacing.xxl },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  greeting: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, color: Colors.primary },
  subGreeting: { fontSize: FontSize.md, color: Colors.textSecondary },
  streak: { alignItems: 'center', backgroundColor: Colors.surface, borderRadius: Radius.lg, padding: Spacing.sm, ...Shadow.sm },
  streakIcon: { fontSize: 24 },
  streakNum: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.accent },
  startCard: { gap: Spacing.md },
  startTitle: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.text },
  startSub: { fontSize: FontSize.md, color: Colors.textSecondary },
  startBtn: { marginTop: Spacing.sm },
  section: { gap: Spacing.md },
  sectionTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.semibold, color: Colors.text },
  wordCard: { gap: Spacing.sm },
  wordCardRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  wordText: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.primary },
  translationText: { fontSize: FontSize.md, color: Colors.textSecondary },
  scoreContainer: { alignItems: 'flex-end' },
  scoreLabel: { fontSize: FontSize.xs, color: Colors.textMuted },
  scoreValue: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.accent },
});
