import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import type { FlashCardContent } from '@/types';
import { Colors } from '@/constants/colors';
import { Spacing, FontSize, FontWeight, Radius } from '@/constants/theme';
import { playAudio } from '@/lib/audio';

interface FlashCardProps {
  content: FlashCardContent;
  onContinue: () => void;
}

export function FlashCard({ content, onContinue }: FlashCardProps) {
  const handleAudio = () => {
    if (content.audio_url) playAudio(content.audio_url);
  };

  return (
    <View style={styles.container}>
      {content.image_url && (
        <Image source={{ uri: content.image_url }} style={styles.image} resizeMode="cover" />
      )}
      <Text style={styles.word}>{content.word}</Text>
      <Text style={styles.translation}>{content.translation}</Text>
      {content.example_sentence && (
        <Text style={styles.example}>"{content.example_sentence}"</Text>
      )}
      {content.audio_url && (
        <TouchableOpacity style={styles.audioBtn} onPress={handleAudio}>
          <Text style={styles.audioIcon}>🔊</Text>
        </TouchableOpacity>
      )}
      <TouchableOpacity style={styles.continueBtn} onPress={onContinue}>
        <Text style={styles.continueBtnText}>Continuar →</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', gap: Spacing.md },
  image: { width: '100%', height: 200, borderRadius: Radius.lg },
  word: { fontSize: FontSize.display, fontWeight: FontWeight.bold, color: Colors.primary },
  translation: { fontSize: FontSize.xl, color: Colors.textSecondary },
  example: { fontSize: FontSize.md, color: Colors.text, fontStyle: 'italic', textAlign: 'center' },
  audioBtn: { padding: Spacing.sm },
  audioIcon: { fontSize: 32 },
  continueBtn: { backgroundColor: Colors.primary, paddingVertical: Spacing.md, paddingHorizontal: Spacing.xl, borderRadius: Radius.md, marginTop: Spacing.md },
  continueBtnText: { color: Colors.white, fontSize: FontSize.md, fontWeight: FontWeight.semibold },
});
