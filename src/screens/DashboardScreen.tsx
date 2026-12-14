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
import { Avatar } from '../components/Avatar';
import { EmptyState } from '../components/EmptyState';
import { FillBar } from '../components/FillBar';
import { StatusPill } from '../components/StatusPill';
import { useAuth } from '../auth/AuthContext';
import { useMonitoring } from '../monitoring';
import type { RootStackParamList } from '../navigation/types';
import { cardShadow, colors, radius, spacing } from '../theme';
import type { TrashBin } from '../types';
import { formatPercent, formatRelativeTime } from '../utils';

type Nav = NativeStackNavigationProp<RootStackParamList>;

function StatCard({
  label,
  value,
  tone = 'default',
}: {
  label: string;
  value: string;
  tone?: 'default' | 'warning';
}) {
  return (
    <View style={[styles.statCard, tone === 'warning' && styles.statCardWarning]}>
      <Text
        style={[styles.statValue, tone === 'warning' && styles.statValueWarning]}
      >
        {value}
      </Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function BinRow({ bin, onPress }: { bin: TrashBin; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.binCard, pressed && styles.pressed]}
    >
      <View style={styles.binHeader}>
        <View style={styles.binHeaderLeft}>
          <Text style={styles.binCode}>{bin.code}</Text>
          <StatusPill status={bin.status} />
        </View>
        <Text style={styles.binPercent}>{formatPercent(bin.fillPercent)}</Text>
      </View>

      <Text style={styles.binName}>{bin.name}</Text>
      <Text style={styles.binLocation}>{bin.locationLabel}</Text>

      <View style={styles.barWrapper}>
        <FillBar fillPercent={bin.fillPercent} status={bin.status} />
      </View>

      <View style={styles.binFooter}>
        <View style={styles.picRow}>
          <Avatar name={bin.pic?.name ?? 'Unassigned'} size={22} uri={bin.pic?.avatarUrl} />
          <Text style={styles.picName} numberOfLines={1}>
            {bin.pic?.name ?? 'No PIC assigned'}
          </Text>
        </View>
        <Text style={styles.updatedAt}>{formatRelativeTime(bin.updatedAt)}</Text>
      </View>
    </Pressable>
  );
}

export function DashboardScreen() {
  const navigation = useNavigation<Nav>();
  const { user } = useAuth();
  const {
    bins,
    stats,
    loading,
    refreshing,
    error,
    lastUpdatedAt,
    refresh,
  } = useMonitoring();

  const firstName = (user?.name ?? user?.username ?? '').split(' ')[0];

  const header = (
    <View>
      <Text style={styles.greeting}>Hi, {firstName || 'admin'} 👋</Text>
      <Text style={styles.subGreeting}>
        {lastUpdatedAt
          ? `Live bin levels · updated ${formatRelativeTime(lastUpdatedAt.toISOString())}`
          : 'Live bin levels · connecting…'}
      </Text>

      {error ? (
        <Pressable onPress={() => refresh({ spinner: true })} style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
          <Text style={styles.errorRetry}>Tap to retry</Text>
        </Pressable>
      ) : null}

      <View style={styles.statsRow}>
        <StatCard label="Bins" value={String(stats?.total ?? bins.length)} />
        <StatCard
          label="Need attention"
          tone="warning"
          value={String(stats?.needsAttention ?? 0)}
        />
        <StatCard label="Avg fill" value={formatPercent(stats?.averageFill ?? 0)} />
      </View>

      <Text style={styles.sectionTitle}>All bins</Text>
    </View>
  );

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <FlatList
        contentContainerStyle={styles.listContent}
        data={bins}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          loading ? undefined : (
            <EmptyState
              body="Start the mock API and pull to refresh. Bins appear as soon as the first reading arrives."
              emoji="🗑️"
              title="No bins yet"
            />
          )
        }
        ListHeaderComponent={header}
        refreshControl={
          <RefreshControl
            colors={[colors.primary]}
            onRefresh={() => refresh({ spinner: true })}
            refreshing={refreshing}
            tintColor={colors.primary}
          />
        }
        renderItem={({ item }) => (
          <BinRow
            bin={item}
            onPress={() => navigation.navigate('TrashDetail', { trashId: item.id })}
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
  listContent: {
    paddingBottom: spacing.xxl,
    paddingHorizontal: spacing.lg,
  },
  greeting: {
    color: colors.text,
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.4,
    marginTop: spacing.md,
  },
  subGreeting: {
    color: colors.textMuted,
    fontSize: 13,
    marginBottom: spacing.lg,
    marginTop: spacing.xs,
  },
  errorBox: {
    backgroundColor: '#FBE8E9',
    borderRadius: radius.md,
    marginBottom: spacing.lg,
    padding: spacing.md,
  },
  errorText: {
    color: colors.danger,
    fontSize: 13,
    lineHeight: 18,
  },
  errorRetry: {
    color: colors.danger,
    fontSize: 12,
    fontWeight: '700',
    marginTop: spacing.xs,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  statCard: {
    ...cardShadow,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    flex: 1,
    padding: spacing.md,
  },
  statCardWarning: {
    backgroundColor: '#FFF6E8',
  },
  statValue: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '800',
  },
  statValueWarning: {
    color: '#9A5B00',
  },
  statLabel: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '600',
    marginTop: spacing.xs,
    textTransform: 'uppercase',
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: spacing.md,
  },
  binCard: {
    ...cardShadow,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    marginBottom: spacing.md,
    padding: spacing.lg,
  },
  pressed: {
    opacity: 0.9,
  },
  binHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  binHeaderLeft: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  binCode: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  binPercent: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '800',
  },
  binName: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '700',
    marginTop: spacing.sm,
  },
  binLocation: {
    color: colors.textMuted,
    fontSize: 13,
    marginTop: 2,
  },
  barWrapper: {
    marginTop: spacing.md,
  },
  binFooter: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.md,
  },
  picRow: {
    alignItems: 'center',
    flexDirection: 'row',
    flexShrink: 1,
    gap: spacing.xs + 2,
  },
  picName: {
    color: colors.textMuted,
    fontSize: 12,
    flexShrink: 1,
  },
  updatedAt: {
    color: colors.textMuted,
    fontSize: 11,
  },
});
