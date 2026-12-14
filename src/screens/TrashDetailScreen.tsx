import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useEffect } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Avatar } from '../components/Avatar';
import { Button } from '../components/Button';
import { FillBar } from '../components/FillBar';
import { StatusPill } from '../components/StatusPill';
import { useMonitoring } from '../monitoring';
import type { RootStackParamList } from '../navigation/types';
import { cardShadow, colors, radius, spacing, statusPalette } from '../theme';
import { formatPercent, formatRelativeTime } from '../utils';

type Props = NativeStackScreenProps<RootStackParamList, 'TrashDetail'>;

function MetaRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.metaRow}>
      <Text style={styles.metaLabel}>{label}</Text>
      <Text style={styles.metaValue}>{value}</Text>
    </View>
  );
}

export function TrashDetailScreen({ route, navigation }: Props) {
  const { trashId } = route.params;
  const { bins, loading, emptyBin } = useMonitoring();
  const bin = bins.find((item) => item.id === trashId);

  useEffect(() => {
    if (bin) {
      navigation.setOptions({ title: bin.code });
    }
  }, [bin, navigation]);

  if (!bin) {
    return (
      <View style={styles.centered}>
        {loading ? (
          <ActivityIndicator color={colors.primary} />
        ) : (
          <Text style={styles.missing}>This bin is no longer available.</Text>
        )}
      </View>
    );
  }

  const palette = statusPalette(bin.status);

  const confirmEmpty = () => {
    Alert.alert(
      'Mark as emptied?',
      `${bin.name} will reset to 0% and resume filling.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Mark emptied',
          style: 'destructive',
          onPress: () => {
            emptyBin(bin.id).catch(() => {});
          },
        },
      ],
    );
  };

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      style={styles.screen}
    >
      <View style={styles.heroCard}>
        <View style={styles.heroHeader}>
          <View style={styles.heroText}>
            <Text style={styles.binName}>{bin.name}</Text>
            <Text style={styles.binLocation}>{bin.locationLabel}</Text>
          </View>
          <StatusPill status={bin.status} />
        </View>

        <Text style={[styles.bigPercent, { color: palette.fg }]}>
          {formatPercent(bin.fillPercent)}
        </Text>
        <Text style={styles.percentCaption}>of bin capacity used</Text>

        <View style={styles.barWrapper}>
          <FillBar fillPercent={bin.fillPercent} height={16} status={bin.status} />
        </View>

        <Text style={styles.readingCaption}>
          Last reading {formatRelativeTime(bin.updatedAt)}
          {bin.autoFill ? '' : ' · filling paused (full)'}
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Bin details</Text>
        <MetaRow label="Bin code" value={bin.code} />
        <MetaRow label="Building" value={bin.location.building} />
        <MetaRow
          label="Floor"
          value={bin.location.floor ? String(bin.location.floor) : '—'}
        />
        <MetaRow label="Room" value={bin.location.room || '—'} />
        <MetaRow
          label="Last emptied"
          value={formatRelativeTime(bin.lastEmptiedAt)}
        />
        <MetaRow
          label="Alert sent"
          value={bin.warnedAt ? formatRelativeTime(bin.warnedAt) : 'Not yet'}
        />
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Person in charge</Text>
        <View style={styles.picRow}>
          <Avatar name={bin.pic?.name ?? 'Unassigned'} size={52} uri={bin.pic?.avatarUrl} />
          <View style={styles.picInfo}>
            <Text style={styles.picName}>{bin.pic?.name ?? 'No PIC assigned'}</Text>
            {bin.pic ? (
              <>
                <Text style={[styles.picMeta, styles.picRole]}>{bin.pic.role}</Text>
                {bin.pic.email ? (
                  <Text style={styles.picMeta}>{bin.pic.email}</Text>
                ) : null}
                {bin.pic.phone ? (
                  <Text style={styles.picMeta}>{bin.pic.phone}</Text>
                ) : null}
              </>
            ) : null}
          </View>
        </View>
      </View>

      <Button onPress={confirmEmpty} title="Mark as emptied" />

      <Text style={styles.footnote}>
        Mock sensor data · thresholds: 80% warning, 95% full
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.background,
    flex: 1,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  centered: {
    alignItems: 'center',
    backgroundColor: colors.background,
    flex: 1,
    justifyContent: 'center',
  },
  missing: {
    color: colors.textMuted,
  },
  heroCard: {
    ...cardShadow,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    marginBottom: spacing.md,
    padding: spacing.xl,
  },
  heroHeader: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  heroText: {
    flex: 1,
    paddingRight: spacing.md,
  },
  binName: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '800',
  },
  binLocation: {
    color: colors.textMuted,
    fontSize: 13,
    marginTop: spacing.xs,
  },
  bigPercent: {
    fontSize: 56,
    fontWeight: '800',
    letterSpacing: -1.5,
    marginTop: spacing.lg,
  },
  percentCaption: {
    color: colors.textMuted,
    fontSize: 13,
    marginBottom: spacing.lg,
  },
  barWrapper: {
    marginBottom: spacing.md,
  },
  readingCaption: {
    color: colors.textMuted,
    fontSize: 12,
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
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.xs + 2,
  },
  metaLabel: {
    color: colors.textMuted,
    fontSize: 13,
  },
  metaValue: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '600',
    maxWidth: '60%',
    textAlign: 'right',
  },
  picRow: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  picInfo: {
    flex: 1,
    marginLeft: spacing.md,
  },
  picName: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
  },
  picMeta: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: 2,
  },
  picRole: {
    textTransform: 'capitalize',
  },
  footnote: {
    color: colors.textMuted,
    fontSize: 11,
    marginTop: spacing.md,
    textAlign: 'center',
  },
});
