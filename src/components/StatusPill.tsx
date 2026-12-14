import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { radius, spacing, statusPalette } from '../theme';
import type { TrashStatus } from '../types';

export function StatusPill({ status }: { status: TrashStatus }) {
  const palette = statusPalette(status);

  return (
    <View style={[styles.pill, { backgroundColor: palette.bg }]}>
      <View style={[styles.dot, { backgroundColor: palette.fg }]} />
      <Text style={[styles.label, { color: palette.fg }]}>{palette.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignItems: 'center',
    borderRadius: radius.pill,
    flexDirection: 'row',
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs,
  },
  dot: {
    borderRadius: 4,
    height: 7,
    marginRight: spacing.xs + 2,
    width: 7,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
  },
});
