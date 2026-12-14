import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../components/Button';
import { Field } from '../components/Field';
import { API_BASE_URL } from '../config';
import { useAuth } from '../auth/AuthContext';
import { colors, radius, spacing } from '../theme';

export function LoginScreen() {
  const { signIn, signingIn } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setError(null);
    try {
      await signIn(username, password);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Sign in failed');
    }
  };

  const useDemoAccount = () => {
    setUsername('admin');
    setPassword('admin123');
    setError(null);
  };

  const canSubmit = username.trim().length > 0 && password.length > 0;

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.badge}>
            <Text style={styles.badgeText}>TRASH IN CLASSROOM</Text>
          </View>

          <Text style={styles.title}>Keep every{'\n'}classroom clean.</Text>
          <Text style={styles.subtitle}>
            Sign in as a school administrator to watch bin levels and act before
            they overflow.
          </Text>

          <View style={styles.card}>
            <Field
              autoCapitalize="none"
              autoComplete="username"
              label="Username"
              onChangeText={setUsername}
              placeholder="admin"
              returnKeyType="next"
              value={username}
            />
            <Field
              autoCapitalize="none"
              label="Password"
              onChangeText={setPassword}
              onSubmitEditing={() => {
                if (canSubmit) {
                  submit();
                }
              }}
              placeholder="••••••••"
              returnKeyType="go"
              secureTextEntry
              value={password}
            />

            {error ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            <Button
              disabled={!canSubmit}
              loading={signingIn}
              onPress={submit}
              title="Sign in"
            />

            <TouchableOpacity onPress={useDemoAccount} style={styles.demoLink}>
              <Text style={styles.demoLinkText}>Use demo admin account</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.footnote}>API: {API_BASE_URL}</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    backgroundColor: colors.background,
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: spacing.xl,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.primarySoft,
    borderRadius: radius.pill,
    marginBottom: spacing.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
  },
  badgeText: {
    color: colors.primaryDark,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  title: {
    color: colors.text,
    fontSize: 34,
    fontWeight: '800',
    letterSpacing: -0.6,
    lineHeight: 40,
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 15,
    lineHeight: 22,
    marginBottom: spacing.xl,
    marginTop: spacing.md,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.xl,
  },
  errorBox: {
    backgroundColor: '#FBE8E9',
    borderRadius: radius.sm,
    marginBottom: spacing.lg,
    padding: spacing.md,
  },
  errorText: {
    color: colors.danger,
    fontSize: 13,
    lineHeight: 18,
  },
  demoLink: {
    alignItems: 'center',
    marginTop: spacing.lg,
    paddingVertical: spacing.sm,
  },
  demoLinkText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  footnote: {
    color: colors.textMuted,
    fontSize: 11,
    marginTop: spacing.xl,
    textAlign: 'center',
  },
});
