import React, { useState, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import type { FillBlankContent } from '@/types';
import { Colors } from '@/constants/colors';
import { Spacing, FontSize, FontWeight, Radius } from '@/constants/theme';

interface BuildSentenceProps {
  content: FillBlankContent;
  onAnswer: (isCorrect: boolean, responseMs: number) => void;
}

export function BuildSentence({ content, onAnswer }: BuildSentenceProps) {
  const [selected, setSelected] = useState<number | null>(null);
  const startedAt = useRef(Date.now());

  const parts = content.sentence.split('___');

  const handleSelect = (index: number) => {
    if (selected !== null) return;
    setSelected(index);
    const responseMs = Date.now() - startedAt.current;
    setTimeout(() => onAnswer(index === content.correct_index, responseMs), 600);
  };

  const optionStyle = (index: number) => {
    if (selected === null) return styles.option;
    if (index === content.correct_index) return [styles.option, styles.correct];
    if (index === selected) return [styles.option, styles.wrong];
    return [styles.option, styles.dimmed];
  };

  return (
    <View style={styles.container}>
      <Text style={styles.translation}>{content.translation}</Text>
      <View style={styles.sentenceContainer}>
        <Text style={styles.sentence}>{parts[0]}</Text>
        <View style={styles.blank}>
          {selected !== null ? (
            <Text style={[styles.blankText, selected === content.correct_index ? styles.blankCorrect : styles.blankWrong]}>
              {content.options[selected]}
            </Text>
          ) : (
            <Text style={styles.blankPlaceholder}>___</Text>
          )}
        </View>
        {parts[1] ? <Text style={styles.sentence}>{parts[1]}</Text> : null}
      </View>
      <View style={styles.options}>
        {content.options.map((opt, i) => (
          <TouchableOpacity key={i} style={optionStyle(i)} onPress={() => handleSelect(i)} disabled={selected !== null}>
            <Text style={styles.optionText}>{opt}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: Spacing.lg },
  translation: { fontSize: FontSize.md, color: Colors.textSecondary, textAlign: 'center', fontStyle: 'italic' },
  sentenceContainer: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 4 },
  sentence: { fontSize: FontSize.xl, color: Colors.text, fontWeight: FontWeight.medium },
  blank: { borderBottomWidth: 2, borderBottomColor: Colors.primary, minWidth: 80, alignItems: 'center', paddingHorizontal: Spacing.sm },
  blankText: { fontSize: FontSize.xl, fontWeight: FontWeight.bold },
  blankCorrect: { color: Colors.success },
  blankWrong: { color: Colors.error },
  blankPlaceholder: { fontSize: FontSize.xl, color: Colors.disabled },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, justifyContent: 'center' },
  option: { backgroundColor: Colors.surface, borderWidth: 2, borderColor: Colors.border, borderRadius: Radius.md, paddingVertical: Spacing.sm, paddingHorizontal: Spacing.md },
  correct: { backgroundColor: Colors.success, borderColor: Colors.success },
  wrong: { backgroundColor: Colors.error, borderColor: Colors.error },
  dimmed: { opacity: 0.4 },
  optionText: { fontSize: FontSize.md, fontWeight: FontWeight.medium, color: Colors.text },
});
