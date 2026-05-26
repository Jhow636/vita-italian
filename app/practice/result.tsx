import React, { useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { useSessionStore } from '@/stores/session.store';
import { Colors } from '@/constants/colors';
import { Spacing, FontSize, FontWeight, Radius } from '@/constants/theme';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

export default function ResultScreen() {
  const { words, wordStates, reset } = useSessionStore();

  const totalResponses = Object.values(wordStates).flatMap((ws) => ws.responses);
  const correct = totalResponses.filter((r) => r.isCorrect).length;
  const accuracy = totalResponses.length > 0 ? Math.round((correct / totalResponses.length) * 100) : 0;

  const handleContinue = () => {
    reset();
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.emoji}>🎉</Text>
        <Text style={styles.title}>Sessão concluída!</Text>
        <Text style={styles.subtitle}>Ottimo lavoro!</Text>

        <View style={styles.statsRow}>
          <Card style={styles.statCard}>
            <Text style={styles.statNum}>{words.length}</Text>
            <Text style={styles.statLabel}>Palavras</Text>
          </Card>
          <Card style={styles.statCard}>
            <Text style={[styles.statNum, { color: Colors.success }]}>{accuracy}%</Text>
            <Text style={styles.statLabel}>Acertos</Text>
          </Card>
          <Card style={styles.statCard}>
            <Text style={styles.statNum}>{totalResponses.length}</Text>
            <Text style={styles.statLabel}>Exercícios</Text>
          </Card>
        </View>

        <View style={styles.wordSummary}>
          {words.map((word) => {
            const ws = wordStates[word.id];
            const wordCorrect = ws?.responses.filter((r) => r.isCorrect).length ?? 0;
            const wordTotal = ws?.responses.length ?? 0;
            return (
              <Card key={word.id} style={styles.wordCard}>
                <Text style={styles.wordText}>{word.word}</Text>
                <Text style={styles.wordTranslation}>{word.translation_pt}</Text>
                <Text style={[styles.wordScore, wordCorrect === wordTotal ? styles.good : styles.warn]}>
                  {wordCorrect}/{wordTotal} corretos
                </Text>
              </Card>
            );
          })}
        </View>

        <Button label="Voltar ao início" onPress={handleContinue} size="lg" />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.lg, gap: Spacing.lg, alignItems: 'center', paddingBottom: Spacing.xxl },
  emoji: { fontSize: 72, marginTop: Spacing.lg },
  title: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, color: Colors.primary },
  subtitle: { fontSize: FontSize.lg, color: Colors.textSecondary, fontStyle: 'italic' },
  statsRow: { flexDirection: 'row', gap: Spacing.sm, width: '100%' },
  statCard: { flex: 1, alignItems: 'center', gap: 4 },
  statNum: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, color: Colors.primary },
  statLabel: { fontSize: FontSize.xs, color: Colors.textMuted },
  wordSummary: { width: '100%', gap: Spacing.sm },
  wordCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  wordText: { fontSize: FontSize.md, fontWeight: FontWeight.bold, color: Colors.primary, flex: 1 },
  wordTranslation: { fontSize: FontSize.sm, color: Colors.textSecondary, flex: 1 },
  wordScore: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold },
  good: { color: Colors.success },
  warn: { color: Colors.warning },
});
