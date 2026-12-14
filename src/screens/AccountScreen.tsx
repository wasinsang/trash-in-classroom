import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Avatar } from '../components/Avatar';
import { Button } from '../components/Button';
import { Field } from '../components/Field';
import { updateProfile, uploadAvatar } from '../api';
import { useAuth } from '../auth/AuthContext';
import { useMonitoring } from '../monitoring';
import { colors, radius, spacing } from '../theme';

type Notice = { tone: 'error' | 'success'; text: string } | null;

export function AccountScreen() {
  const { token, user, setUser, signOut } = useAuth();
  const { advanceSensors, resetMock } = useMonitoring();

  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [className, setClassName] = useState(user?.className ?? '');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);

  if (!user || !token) {
    return null;
  }

  const pickAvatar = async () => {
    setNotice(null);
    const result = await launchImageLibrary({
      mediaType: 'photo',
      selectionLimit: 1,
      quality: 0.8,
    });

    if (result.didCancel) {
      return;
    }
    if (result.errorCode) {
      setNotice({ tone: 'error', text: result.errorMessage ?? 'Could not open gallery' });
      return;
    }

    const asset = result.assets?.[0];
    if (!asset?.uri) {
      return;
    }

    setUploading(true);
    try {
      const response = await uploadAvatar(token, {
        uri: asset.uri,
        fileName: asset.fileName,
        type: asset.type,
      });
      setUser(response.user);
      setNotice({ tone: 'success', text: 'Profile picture updated' });
    } catch (cause) {
      setNotice({
        tone: 'error',
        text: cause instanceof Error ? cause.message : 'Upload failed',
      });
    } finally {
      setUploading(false);
    }
  };

  const save = async () => {
    if (!name.trim()) {
      setNotice({ tone: 'error', text: 'Name cannot be empty' });
      return;
    }

    setSaving(true);
    setNotice(null);
    try {
      const response = await updateProfile(token, {
        name,
        email,
        phone,
        className,
      });
      setUser(response.user);
      setNotice({ tone: 'success', text: 'Profile saved' });
    } catch (cause) {
      setNotice({
        tone: 'error',
        text: cause instanceof Error ? cause.message : 'Could not save profile',
      });
    } finally {
      setSaving(false);
    }
  };

  const confirmSignOut = () => {
    Alert.alert('Sign out?', 'You will need your username and password again.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign out', style: 'destructive', onPress: () => signOut().catch(() => {}) },
    ]);
  };

  const confirmReset = () => {
    Alert.alert(
      'Reset mock data?',
      'All bins go back to 0% and every alert is cleared.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            resetMock().catch(() => {});
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.title}>Account</Text>
          <Text style={styles.subtitle}>Your admin profile and app settings.</Text>

          <View style={styles.profileCard}>
            <Pressable
              accessibilityRole="button"
              disabled={uploading}
              onPress={pickAvatar}
              style={styles.avatarWrapper}
            >
              <Avatar name={name || user.username} size={84} uri={user.avatarUrl} />
              {uploading ? (
                <View style={styles.avatarOverlay}>
                  <ActivityIndicator color="#FFFFFF" />
                </View>
              ) : null}
            </Pressable>

            <View style={styles.profileText}>
              <Text style={styles.profileName}>{user.name || user.username}</Text>
              <Text style={styles.profileHandle}>@{user.username}</Text>
              <View style={styles.roleChip}>
                <Text style={styles.roleChipText}>{user.role.toUpperCase()}</Text>
              </View>
            </View>
          </View>

          <Pressable onPress={pickAvatar} style={styles.changePhoto}>
            <Text style={styles.changePhotoText}>
              {uploading ? 'Uploading…' : 'Change profile picture'}
            </Text>
          </Pressable>

          {notice ? (
            <View
              style={[
                styles.notice,
                notice.tone === 'error' ? styles.noticeError : styles.noticeSuccess,
              ]}
            >
              <Text
                style={[
                  styles.noticeText,
                  notice.tone === 'error' ? styles.noticeTextError : styles.noticeTextSuccess,
                ]}
              >
                {notice.text}
              </Text>
            </View>
          ) : null}

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Profile details</Text>
            <Field label="Full name" onChangeText={setName} value={name} />
            <Field
              autoCapitalize="none"
              keyboardType="email-address"
              label="Email"
              onChangeText={setEmail}
              placeholder="you@school.edu"
              value={email}
            />
            <Field
              keyboardType="phone-pad"
              label="Phone"
              onChangeText={setPhone}
              placeholder="+62 …"
              value={phone}
            />
            <Field
              label="Class / unit"
              onChangeText={setClassName}
              placeholder="e.g. Class 7A"
              value={className}
            />
            <Button loading={saving} onPress={save} title="Save changes" />
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Mock sensors</Text>
            <Text style={styles.cardBody}>
              There is no smart bin hardware yet, so the API simulates fill
              levels. Use these tools to trigger the 80% alert flow.
            </Text>
            <Button
              onPress={() => advanceSensors(15).catch(() => {})}
              style={styles.toolButton}
              title="Advance sensors +15%"
              variant="secondary"
            />
            <Button
              onPress={confirmReset}
              title="Reset all bins"
              variant="ghost"
            />
          </View>

          <Button onPress={confirmSignOut} title="Sign out" variant="danger" />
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
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  title: {
    color: colors.text,
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 13,
    marginBottom: spacing.lg,
    marginTop: spacing.xs,
  },
  profileCard: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    flexDirection: 'row',
    padding: spacing.lg,
  },
  avatarWrapper: {
    borderRadius: 42,
  },
  avatarOverlay: {
    alignItems: 'center',
    backgroundColor: 'rgba(17,33,26,0.45)',
    borderRadius: 42,
    bottom: 0,
    justifyContent: 'center',
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  profileText: {
    flex: 1,
    marginLeft: spacing.lg,
  },
  profileName: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '800',
  },
  profileHandle: {
    color: colors.textMuted,
    fontSize: 13,
    marginTop: 2,
  },
  roleChip: {
    alignSelf: 'flex-start',
    backgroundColor: colors.primarySoft,
    borderRadius: radius.pill,
    marginTop: spacing.sm,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 3,
  },
  roleChipText: {
    color: colors.primaryDark,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  changePhoto: {
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  changePhotoText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '700',
  },
  notice: {
    borderRadius: radius.md,
    marginBottom: spacing.lg,
    padding: spacing.md,
  },
  noticeError: {
    backgroundColor: '#FBE8E9',
  },
  noticeSuccess: {
    backgroundColor: colors.primarySoft,
  },
  noticeText: {
    fontSize: 13,
    lineHeight: 18,
  },
  noticeTextError: {
    color: colors.danger,
  },
  noticeTextSuccess: {
    color: colors.primaryDark,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    marginBottom: spacing.md,
    padding: spacing.lg,
  },
  cardTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '700',
    marginBottom: spacing.md,
  },
  cardBody: {
    color: colors.textMuted,
    fontSize: 13,
    lineHeight: 19,
    marginBottom: spacing.md,
  },
  toolButton: {
    marginBottom: spacing.sm,
  },
});
