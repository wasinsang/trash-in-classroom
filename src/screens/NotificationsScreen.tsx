import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState } from '../components/EmptyState';
import { FillBar } from '../components/FillBar';
import { useMonitoring } from '../monitoring';
import type { RootStackParamList } from '../navigation/types';
import { colors, radius, spacing } from '../theme';
import type { AlertNotification } from '../types';
import { formatPercent, formatRelativeTime } from '../utils';

type Nav = NativeStackNavigationProp<RootStackParamList>;

function AlertRow({
  alert,
  onPress,
}: {
  alert: AlertNotification;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.alertCard,
        !alert.read && styles.unreadCard,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.alertHeader}>
        <View style={styles.alertTitleRow}>
          {!alert.read ? <View style={styles.unreadDot} /> : null}
          <Text style={styles.alertTitle}>{alert.title}</Text>
        </View>
        <Text style={styles.alertTime}>{formatRelativeTime(alert.createdAt)}</Text>
      </View>

      <Text style={styles.alertBody}>{alert.body}</Text>

      {alert.trash ? (
        <View style={styles.alertFooter}>
          <Text style={styles.alertLocation}>{alert.trash.locationLabel}</Text>
          <Text style={styles.alertLevel}>{formatPercent(alert.trash.fillPercent)}</Text>
        </View>
      ) : null}

      {alert.trash ? (
        <View style={styles.barWrapper}>
          <FillBar
            fillPercent={alert.trash.fillPercent}
            height={6}
            status={alert.trash.status}
          />
        </View>
      ) : null}
    </Pressable>
  );
}

export function NotificationsScreen() {
  const navigation = useNavigation<Nav>();
  const {
    notifications,
    unreadCount,
    refreshing,
    loading,
    markRead,
    markAllRead,
    refresh,
  } = useMonitoring();

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Alerts</Text>
          <Text style={styles.subtitle}>
            {unreadCount > 0
              ? `${unreadCount} unread · bins at 80% or more`
              : 'Everything is under control'}
          </Text>
        </View>
        {unreadCount > 0 ? (
          <Pressable onPress={() => markAllRead().catch(() => {})}>
            <Text style={styles.markAll}>Mark all read</Text>
          </Pressable>
        ) : null}
      </View>

      <FlatList
        contentContainerStyle={styles.listContent}
        data={notifications}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          loading ? undefined : (
            <EmptyState
              body="When a bin reaches 80% of capacity, an alert will show up here and as a device notification."
              emoji="🔔"
              title="No alerts yet"
            />
          )
        }
        refreshControl={
          <RefreshControl
            colors={[colors.primary]}
            onRefresh={() => refresh({ spinner: true })}
            refreshing={refreshing}
            tintColor={colors.primary}
          />
        }
        renderItem={({ item }) => (
          <AlertRow
            alert={item}
            onPress={() => {
              if (!item.read) {
                markRead(item.id).catch(() => {});
              }
              if (item.trash) {
                navigation.navigate('TrashDetail', { trashId: item.trash.id });
              }
            }}
          />
        )}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    backgroundColor: colors.background,
    flex: 1,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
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
    marginTop: spacing.xs,
  },
  markAll: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '700',
  },
  listContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  alertCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    marginBottom: spacing.md,
    padding: spacing.lg,
  },
  unreadCard: {
    borderColor: '#F2C8CB',
    borderWidth: 1,
  },
  pressed: {
    opacity: 0.9,
  },
  alertHeader: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  alertTitleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    flex: 1,
    paddingRight: spacing.sm,
  },
  unreadDot: {
    backgroundColor: '#B4292F',
    borderRadius: 4,
    height: 8,
    marginRight: spacing.sm,
    width: 8,
  },
  alertTitle: {
    color: colors.text,
    flexShrink: 1,
    fontSize: 15,
    fontWeight: '700',
  },
  alertTime: {
    color: colors.textMuted,
    fontSize: 11,
  },
  alertBody: {
    color: colors.textMuted,
    fontSize: 13,
    lineHeight: 19,
    marginTop: spacing.sm,
  },
  alertFooter: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.md,
  },
  alertLocation: {
    color: colors.textMuted,
    fontSize: 12,
  },
  alertLevel: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '700',
  },
  barWrapper: {
    marginTop: spacing.sm,
  },
});
