import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, SafeAreaView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { supabase } from '@/lib/supabase';
import { Colors } from '@/constants/colors';
import { Spacing, FontSize, FontWeight, Radius, Shadow } from '@/constants/theme';
import { Card } from '@/components/ui/Card';

interface GrammarLesson {
  id: string;
  title: string;
  cefr_level: string;
  order_in_level: number;
  rule_text: string;
  related_tags: string[];
}

export default function GrammarScreen() {
  const [lessons, setLessons] = useState<GrammarLesson[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from('grammar_lessons')
      .select('*')
      .eq('cefr_level', 'A1')
      .order('order_in_level')
      .then(({ data }) => {
        setLessons(data ?? []);
        setLoading(false);
      });
  }, []);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Gramática A1</Text>
        <Text style={styles.subtitle}>Mini-lições de 3 minutos</Text>

        {loading ? (
          <ActivityIndicator color={Colors.primary} style={{ marginTop: Spacing.xl }} />
        ) : (
          <View style={styles.list}>
            {lessons.map((lesson, index) => (
              <TouchableOpacity
                key={lesson.id}
                onPress={() => router.push(`/lesson/${lesson.id}`)}
                activeOpacity={0.8}
              >
                <Card style={styles.lessonCard} elevated>
                  <View style={styles.numberBadge}>
                    <Text style={styles.numberText}>{index + 1}</Text>
                  </View>
                  <View style={styles.lessonInfo}>
                    <Text style={styles.lessonTitle}>{lesson.title}</Text>
                    <View style={styles.tags}>
                      {lesson.related_tags.slice(0, 3).map((tag) => (
                        <View key={tag} style={styles.tag}>
                          <Text style={styles.tagText}>{tag}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                  <Text style={styles.arrow}>›</Text>
                </Card>
              </TouchableOpacity>
            ))}
            {lessons.length === 0 && (
              <Text style={styles.empty}>Nenhuma lição disponível ainda.</Text>
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.lg, gap: Spacing.md, paddingBottom: Spacing.xxl },
  title: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, color: Colors.primary },
  subtitle: { fontSize: FontSize.md, color: Colors.textSecondary, marginTop: -Spacing.sm },
  list: { gap: Spacing.sm },
  lessonCard: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  numberBadge: { width: 36, height: 36, borderRadius: Radius.full, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
  numberText: { color: Colors.white, fontWeight: FontWeight.bold, fontSize: FontSize.sm },
  lessonInfo: { flex: 1, gap: 4 },
  lessonTitle: { fontSize: FontSize.md, fontWeight: FontWeight.semibold, color: Colors.text },
  tags: { flexDirection: 'row', gap: 4, flexWrap: 'wrap' },
  tag: { backgroundColor: Colors.surfaceSecondary, borderRadius: Radius.sm, paddingHorizontal: Spacing.xs, paddingVertical: 2 },
  tagText: { fontSize: FontSize.xs, color: Colors.textSecondary },
  arrow: { fontSize: 24, color: Colors.textMuted },
  empty: { textAlign: 'center', color: Colors.textMuted, fontSize: FontSize.md, marginTop: Spacing.xl },
});
