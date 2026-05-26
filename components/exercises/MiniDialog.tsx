import React, { useState, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import type { DialogContent } from '@/types';
import { Colors } from '@/constants/colors';
import { Spacing, FontSize, FontWeight, Radius } from '@/constants/theme';

interface MiniDialogProps {
  content: DialogContent;
  onAnswer: (isCorrect: boolean, responseMs: number) => void;
}

export function MiniDialog({ content, onAnswer }: MiniDialogProps) {
  const [selected, setSelected] = useState<number | null>(null);
  const startedAt = useRef(Date.now());

  const handleSelect = (index: number) => {
    if (selected !== null) return;
    setSelected(index);
    const responseMs = Date.now() - startedAt.current;
    setTimeout(() => onAnswer(index === content.correct_index, responseMs), 800);
  };

  const isCorrect = selected === content.correct_index;

  return (
    <View style={styles.container}>
      <View style={styles.contextBadge}>
        <Text style={styles.contextText}>{content.context}</Text>
      </View>
      <View style={styles.npcBubble}>
        <Text style={styles.npcName}>{content.npc_name}</Text>
        <Text style={styles.npcLine}>"{content.npc_line}"</Text>
      </View>
      <Text style={styles.prompt}>Como você responde?</Text>
      <View style={styles.options}>
        {content.options.map((opt, i) => (
          <TouchableOpacity
            key={i}
            style={[
              styles.option,
              selected !== null && i === content.correct_index && styles.correct,
              selected === i && i !== content.correct_index && styles.wrong,
            ]}
            onPress={() => handleSelect(i)}
            disabled={selected !== null}
          >
            <Text style={styles.optionText}>{opt}</Text>
          </TouchableOpacity>
        ))}
      </View>
      {selected !== null && (
        <View style={[styles.reactionBubble, isCorrect ? styles.reactionGood : styles.reactionBad]}>
          <Text style={styles.reactionText}>
            {isCorrect ? content.reaction_correct : content.reaction_wrong}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: Spacing.md },
  contextBadge: { alignSelf: 'center', backgroundColor: Colors.accent, paddingVertical: 4, paddingHorizontal: Spacing.md, borderRadius: Radius.full },
  contextText: { fontSize: FontSize.xs, color: Colors.white, fontWeight: FontWeight.semibold },
  npcBubble: { backgroundColor: Colors.surfaceSecondary, borderRadius: Radius.lg, padding: Spacing.md, borderLeftWidth: 4, borderLeftColor: Colors.primaryLight },
  npcName: { fontSize: FontSize.sm, fontWeight: FontWeight.bold, color: Colors.primary, marginBottom: 4 },
  npcLine: { fontSize: FontSize.lg, color: Colors.text, fontStyle: 'italic' },
  prompt: { fontSize: FontSize.md, color: Colors.textSecondary, textAlign: 'center' },
  options: { gap: Spacing.sm },
  option: { backgroundColor: Colors.surface, borderWidth: 2, borderColor: Colors.border, borderRadius: Radius.md, padding: Spacing.md },
  correct: { backgroundColor: Colors.success, borderColor: Colors.success },
  wrong: { backgroundColor: Colors.error, borderColor: Colors.error },
  optionText: { fontSize: FontSize.md, color: Colors.text },
  reactionBubble: { borderRadius: Radius.lg, padding: Spacing.md },
  reactionGood: { backgroundColor: '#D4EDDA' },
  reactionBad: { backgroundColor: '#F8D7DA' },
  reactionText: { fontSize: FontSize.md, textAlign: 'center', fontStyle: 'italic' },
});
