import React from 'react';
import { StyleSheet, View } from 'react-native';
import { statusPalette } from '../theme';
import type { TrashStatus } from '../types';
import { clampPercent } from '../utils';

type Props = {
  fillPercent: number;
  status: TrashStatus;
  height?: number;
};

export function FillBar({ fillPercent, status, height = 10 }: Props) {
  const palette = statusPalette(status);
  const width = `${clampPercent(fillPercent)}%` as const;

  return (
    <View style={[styles.track, { height, borderRadius: height / 2 }]}>
      <View
        style={[
          styles.fill,
          { width, height, borderRadius: height / 2, backgroundColor: palette.fg },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    backgroundColor: '#E6ECE3',
    overflow: 'hidden',
    width: '100%',
  },
  fill: {
    minWidth: 3,
  },
});
