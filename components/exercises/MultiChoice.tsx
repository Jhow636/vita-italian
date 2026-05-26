import React, { useState, useRef } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, withSequence, withTiming } from 'react-native-reanimated';
import type { MultiChoiceContent } from '@/types';
import { Colors } from '@/constants/colors';
import { Spacing, FontSize, FontWeight, Radius } from '@/constants/theme';
import { playAudio } from '@/lib/audio';

interface MultiChoiceProps {
  content: MultiChoiceContent;
  onAnswer: (isCorrect: boolean, responseMs: number) => void;
}

export function MultiChoice({ content, onAnswer }: MultiChoiceProps) {
  const [selected, setSelected] = useState<number | null>(null);
  const startedAt = useRef(Date.now());

  const handleSelect = (index: number) => {
    if (selected !== null) return;
    setSelected(index);
    const responseMs = Date.now() - startedAt.current;
    setTimeout(() => onAnswer(index === content.correct_index, responseMs), 600);
  };

  const optionColor = (index: number) => {
    if (selected === null) return Colors.surface;
    if (index === content.correct_index) return Colors.success;
    if (index === selected) return Colors.error;
    return Colors.surface;
  };

  const optionTextColor = (index: number) => {
    if (selected === null) return Colors.text;
    if (index === content.correct_index || index === selected) return Colors.white;
    return Colors.textMuted;
  };

  return (
    <View style={styles.container}>
      <Text style={styles.question}>{content.question}</Text>
      {content.image_url && (
        <Image source={{ uri: content.image_url }} style={styles.image} resizeMode="cover" />
      )}
      {content.audio_url && (
        <TouchableOpacity style={styles.audioBtn} onPress={() => playAudio(content.audio_url!)}>
          <Text style={styles.audioIcon}>🔊 Ouvir</Text>
        </TouchableOpacity>
      )}
      <View style={styles.options}>
        {content.options.map((opt, i) => (
          <TouchableOpacity
            key={i}
            style={[styles.option, { backgroundColor: optionColor(i) }]}
            onPress={() => handleSelect(i)}
            disabled={selected !== null}
          >
            <Text style={[styles.optionText, { color: optionTextColor(i) }]}>{opt}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: Spacing.md },
  question: { fontSize: FontSize.lg, fontWeight: FontWeight.semibold, color: Colors.text, textAlign: 'center' },
  image: { width: '100%', height: 180, borderRadius: Radius.lg },
  audioBtn: { alignSelf: 'center', backgroundColor: Colors.primaryLight, paddingVertical: Spacing.sm, paddingHorizontal: Spacing.lg, borderRadius: Radius.md },
  audioIcon: { color: Colors.white, fontWeight: FontWeight.semibold },
  options: { gap: Spacing.sm },
  option: { padding: Spacing.md, borderRadius: Radius.md, borderWidth: 2, borderColor: Colors.border, alignItems: 'center' },
  optionText: { fontSize: FontSize.md, fontWeight: FontWeight.medium },
});
