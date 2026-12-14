import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../components/Button';
import { useAuth } from '../auth/AuthContext';
import { colors, radius, spacing } from '../theme';

export function AccessDeniedScreen() {
  const { user, signOut } = useAuth();

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.card}>
        <Text style={styles.emoji}>🔒</Text>
        <Text style={styles.title}>Admin access only</Text>
        <Text style={styles.body}>
          You are signed in as{' '}
          <Text style={styles.strong}>{user?.username ?? 'unknown'}</Text> with the{' '}
          <Text style={styles.strong}>{user?.role ?? 'unknown'}</Text> role. The
          trash dashboard is currently limited to administrators.
        </Text>

        <Button
          onPress={() => signOut().catch(() => {})}
          style={styles.button}
          title="Sign out"
          variant="secondary"
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    backgroundColor: colors.background,
    flex: 1,
    justifyContent: 'center',
    padding: spacing.xl,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.xl,
  },
  emoji: {
    fontSize: 40,
    marginBottom: spacing.md,
  },
  title: {
    color: colors.text,
    fontSize: 24,
    fontWeight: '800',
    marginBottom: spacing.md,
  },
  body: {
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 21,
  },
  strong: {
    color: colors.text,
    fontWeight: '700',
  },
  button: {
    marginTop: spacing.xl,
  },
});
