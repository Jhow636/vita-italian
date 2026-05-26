import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, SafeAreaView, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { supabase } from '@/lib/supabase';
import { Colors } from '@/constants/colors';
import { Spacing, FontSize, FontWeight, Radius } from '@/constants/theme';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

interface GrammarLesson {
  id: string;
  title: string;
  cefr_level: string;
  rule_text: string;
  examples: Array<{ italian: string; portuguese: string }>;
  related_tags: string[];
}

export default function LessonScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [lesson, setLesson] = useState<GrammarLesson | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    supabase
      .from('grammar_lessons')
      .select('*')
      .eq('id', id)
      .single()
      .then(({ data }) => {
        setLesson(data);
        setLoading(false);
      });
  }, [id]);

  if (loading) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.center}>
          <ActivityIndicator color={Colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  if (!lesson) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.center}>
          <Text style={styles.error}>Lição não encontrada.</Text>
          <Button label="Voltar" onPress={() => router.back()} variant="outline" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.headerRow}>
          <Button label="← Voltar" onPress={() => router.back()} variant="ghost" size="sm" />
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{lesson.cefr_level}</Text>
          </View>
        </View>

        <Text style={styles.title}>{lesson.title}</Text>

        <Card style={styles.ruleCard}>
          <Text style={styles.ruleLabel}>📌 Regra</Text>
          <Text style={styles.ruleText}>{lesson.rule_text}</Text>
        </Card>

        {lesson.examples && lesson.examples.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Exemplos</Text>
            {lesson.examples.map((ex, i) => (
              <Card key={i} style={styles.exampleCard}>
                <Text style={styles.italian}>{ex.italian}</Text>
                <Text style={styles.portuguese}>{ex.portuguese}</Text>
              </Card>
            ))}
          </View>
        )}

        <View style={styles.tags}>
          {lesson.related_tags.map((tag) => (
            <View key={tag} style={styles.tag}>
              <Text style={styles.tagText}>{tag}</Text>
            </View>
          ))}
        </View>

        <Button label="Entendido!" onPress={() => router.back()} size="lg" />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.lg, gap: Spacing.lg, paddingBottom: Spacing.xxl },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.md },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  badge: { backgroundColor: Colors.accent, borderRadius: Radius.sm, paddingHorizontal: Spacing.sm, paddingVertical: 4 },
  badgeText: { color: Colors.white, fontWeight: FontWeight.bold, fontSize: FontSize.sm },
  title: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, color: Colors.primary },
  ruleCard: { backgroundColor: Colors.primaryDark, gap: Spacing.sm },
  ruleLabel: { fontSize: FontSize.sm, color: Colors.accent, fontWeight: FontWeight.bold },
  ruleText: { fontSize: FontSize.md, color: Colors.white, lineHeight: 24 },
  section: { gap: Spacing.sm },
  sectionTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.semibold, color: Colors.text },
  exampleCard: { gap: 4 },
  italian: { fontSize: FontSize.lg, fontWeight: FontWeight.semibold, color: Colors.primary, fontStyle: 'italic' },
  portuguese: { fontSize: FontSize.md, color: Colors.textSecondary },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs },
  tag: { backgroundColor: Colors.surfaceSecondary, borderRadius: Radius.sm, paddingHorizontal: Spacing.sm, paddingVertical: 4 },
  tagText: { fontSize: FontSize.sm, color: Colors.textSecondary },
  error: { fontSize: FontSize.md, color: Colors.error },
});
