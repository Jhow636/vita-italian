import React from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { Colors } from '@/constants/colors';
import { Radius } from '@/constants/theme';

interface ProgressBarProps {
  progress: number; // 0-1
  color?: string;
  height?: number;
}

export function ProgressBar({ progress, color = Colors.primary, height = 8 }: ProgressBarProps) {
  const animStyle = useAnimatedStyle(() => ({
    width: withTiming(`${Math.min(progress, 1) * 100}%`, { duration: 400 }),
  }));

  return (
    <View style={[styles.track, { height }]}>
      <Animated.View style={[styles.fill, animStyle, { backgroundColor: color, height }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: '100%',
    backgroundColor: Colors.border,
    borderRadius: Radius.full,
    overflow: 'hidden',
  },
  fill: {
    borderRadius: Radius.full,
  },
});
