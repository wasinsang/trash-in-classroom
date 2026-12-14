import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { resolveAssetUrl } from '../api';
import { colors } from '../theme';
import { initials } from '../utils';

type Props = {
  name: string;
  uri?: string | null;
  size?: number;
};

export function Avatar({ name, uri, size = 44 }: Props) {
  const resolved = resolveAssetUrl(uri);
  const dimension = { width: size, height: size, borderRadius: size / 2 };

  if (resolved) {
    return <Image source={{ uri: resolved }} style={[styles.image, dimension]} />;
  }

  return (
    <View style={[styles.fallback, dimension]}>
      <Text style={[styles.initials, { fontSize: Math.round(size * 0.36) }]}>
        {initials(name)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  image: {
    backgroundColor: colors.surfaceMuted,
  },
  fallback: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    justifyContent: 'center',
  },
  initials: {
    color: colors.primaryDark,
    fontWeight: '700',
  },
});
