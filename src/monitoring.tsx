import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AppState } from 'react-native';
import * as api from './api';
import { useAuth } from './auth/AuthContext';
import { POLL_INTERVAL_MS } from './config';
import { showTrashAlert } from './notifications';
import type { AlertNotification, DashboardStats, TrashBin } from './types';

type MonitoringContextValue = {
  bins: TrashBin[];
  stats: DashboardStats | null;
  notifications: AlertNotification[];
  unreadCount: number;
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  lastUpdatedAt: Date | null;
  refresh: (options?: { spinner?: boolean }) => Promise<void>;
  markRead: (id: string) => Promise<void>;
  markAllRead: () => Promise<void>;
  emptyBin: (id: string) => Promise<void>;
  advanceSensors: (amount: number) => Promise<void>;
  resetMock: () => Promise<void>;
};

const MonitoringContext = createContext<MonitoringContextValue | null>(null);

export function MonitoringProvider({ children }: { children: React.ReactNode }) {
  const { token, signOut } = useAuth();

  const [bins, setBins] = useState<TrashBin[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [notifications, setNotifications] = useState<AlertNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdatedAt, setLastUpdatedAt] = useState<Date | null>(null);

  const seenIds = useRef<Set<string>>(new Set());
  const baselineLoaded = useRef(false);
  const inFlight = useRef(false);

  const handleAuthError = useCallback(
    (cause: unknown) => {
      if (cause instanceof api.ApiError && cause.status === 401) {
        signOut().catch(() => {});
        return true;
      }
      return false;
    },
    [signOut],
  );

  const refresh = useCallback(
    async (options?: { spinner?: boolean }) => {
      if (!token || inFlight.current) {
        return;
      }

      inFlight.current = true;
      if (options?.spinner) {
        setRefreshing(true);
      }

      try {
        const [dashboard, inbox] = await Promise.all([
          api.fetchDashboard(token),
          api.fetchNotifications(token),
        ]);

        setBins(dashboard.bins);
        setStats(dashboard.stats);
        setNotifications(inbox.notifications);
        setUnreadCount(inbox.unreadCount);
        setLastUpdatedAt(new Date());
        setError(null);

        if (baselineLoaded.current) {
          const freshAlerts = inbox.notifications.filter(
            (item) => !item.read && !seenIds.current.has(item.id),
          );
          freshAlerts.forEach((item) => {
            showTrashAlert(item).catch(() => {});
          });
        }

        seenIds.current = new Set(inbox.notifications.map((item) => item.id));
        baselineLoaded.current = true;
      } catch (cause) {
        if (!handleAuthError(cause)) {
          setError(cause instanceof Error ? cause.message : 'Could not load data');
        }
      } finally {
        inFlight.current = false;
        setLoading(false);
        setRefreshing(false);
      }
    },
    [token, handleAuthError],
  );

  useEffect(() => {
    if (!token) {
      return;
    }

    refresh().catch(() => {});

    const interval = setInterval(() => {
      refresh().catch(() => {});
    }, POLL_INTERVAL_MS);

    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        refresh().catch(() => {});
      }
    });

    return () => {
      clearInterval(interval);
      subscription.remove();
    };
  }, [token, refresh]);

  const markRead = useCallback(
    async (id: string) => {
      if (!token) {
        return;
      }
      setNotifications((current) =>
        current.map((item) => (item.id === id ? { ...item, read: true } : item)),
      );
      setUnreadCount((count) => Math.max(0, count - 1));

      try {
        await api.markNotificationRead(token, id);
      } catch (cause) {
        if (!handleAuthError(cause)) {
          setError(cause instanceof Error ? cause.message : 'Could not mark as read');
        }
      }
    },
    [token, handleAuthError],
  );

  const markAllRead = useCallback(async () => {
    if (!token) {
      return;
    }
    setNotifications((current) => current.map((item) => ({ ...item, read: true })));
    setUnreadCount(0);

    try {
      await api.markAllNotificationsRead(token);
    } catch (cause) {
      if (!handleAuthError(cause)) {
        setError(cause instanceof Error ? cause.message : 'Could not mark all as read');
      }
    }
  }, [token, handleAuthError]);

  const emptyBin = useCallback(
    async (id: string) => {
      if (!token) {
        return;
      }
      try {
        await api.emptyTrashBin(token, id);
        await refresh();
      } catch (cause) {
        if (!handleAuthError(cause)) {
          setError(cause instanceof Error ? cause.message : 'Could not empty the bin');
        }
      }
    },
    [token, refresh, handleAuthError],
  );

  const advanceSensors = useCallback(
    async (amount: number) => {
      if (!token) {
        return;
      }
      try {
        await api.advanceMockSensors(token, amount);
        await refresh();
      } catch (cause) {
        if (!handleAuthError(cause)) {
          setError(cause instanceof Error ? cause.message : 'Could not advance sensors');
        }
      }
    },
    [token, refresh, handleAuthError],
  );

  const resetMock = useCallback(async () => {
    if (!token) {
      return;
    }
    try {
      await api.resetMockData(token);
      seenIds.current = new Set();
      baselineLoaded.current = true;
      await refresh();
    } catch (cause) {
      if (!handleAuthError(cause)) {
        setError(cause instanceof Error ? cause.message : 'Could not reset mock data');
      }
    }
  }, [token, refresh, handleAuthError]);

  const value = useMemo<MonitoringContextValue>(
    () => ({
      bins,
      stats,
      notifications,
      unreadCount,
      loading,
      refreshing,
      error,
      lastUpdatedAt,
      refresh,
      markRead,
      markAllRead,
      emptyBin,
      advanceSensors,
      resetMock,
    }),
    [
      bins,
      stats,
      notifications,
      unreadCount,
      loading,
      refreshing,
      error,
      lastUpdatedAt,
      refresh,
      markRead,
      markAllRead,
      emptyBin,
      advanceSensors,
      resetMock,
    ],
  );

  return (
    <MonitoringContext.Provider value={value}>{children}</MonitoringContext.Provider>
  );
}

export function useMonitoring(): MonitoringContextValue {
  const value = useContext(MonitoringContext);
  if (!value) {
    throw new Error('useMonitoring must be used inside MonitoringProvider');
  }
  return value;
}
