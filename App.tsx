/**
 * Trash in Classroom
 *
 * @format
 */

import React from 'react';
import { ActivityIndicator, StatusBar, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from './src/auth/AuthContext';
import { MonitoringProvider } from './src/monitoring';
import { AppNavigator } from './src/navigation';
import { AccessDeniedScreen } from './src/screens/AccessDeniedScreen';
import { LoginScreen } from './src/screens/LoginScreen';
import { colors, spacing } from './src/theme';

function Splash() {
  return (
    <View style={styles.splash}>
      <Text style={styles.splashMark}>🗑️</Text>
      <Text style={styles.splashTitle}>Trash in Classroom</Text>
      <ActivityIndicator color={colors.primary} style={styles.splashLoader} />
    </View>
  );
}

function Root() {
  const { initializing, token, user } = useAuth();

  if (initializing) {
    return <Splash />;
  }

  if (!token || !user) {
    return <LoginScreen />;
  }

  // Roles: admin only for now. Other roles can sign in but see a gate screen.
  if (user.role !== 'admin') {
    return <AccessDeniedScreen />;
  }

  return (
    <MonitoringProvider>
      <AppNavigator />
    </MonitoringProvider>
  );
}

function App() {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" />
      <AuthProvider>
        <Root />
      </AuthProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  splash: {
    alignItems: 'center',
    backgroundColor: colors.background,
    flex: 1,
    justifyContent: 'center',
  },
  splashMark: {
    fontSize: 44,
  },
  splashTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '800',
    marginTop: spacing.md,
  },
  splashLoader: {
    marginTop: spacing.xl,
  },
});

export default App;
