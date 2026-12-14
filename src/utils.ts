import {
  EMPTY_THRESHOLD,
  FULL_THRESHOLD,
  WARNING_THRESHOLD,
} from './config';
import type { TrashStatus } from './types';

export function statusForFill(fillPercent: number): TrashStatus {
  if (fillPercent <= EMPTY_THRESHOLD) {
    return 'empty';
  }
  if (fillPercent >= FULL_THRESHOLD) {
    return 'full';
  }
  if (fillPercent >= WARNING_THRESHOLD) {
    return 'almost_full';
  }
  return 'ok';
}

export function clampPercent(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }
  return Math.min(100, Math.max(0, value));
}

export function formatPercent(value: number): string {
  return `${Math.round(clampPercent(value))}%`;
}

export function formatRelativeTime(iso: string, now: number = Date.now()): string {
  const timestamp = Date.parse(iso);
  if (Number.isNaN(timestamp)) {
    return 'unknown';
  }

  const seconds = Math.max(0, Math.round((now - timestamp) / 1000));
  if (seconds < 30) {
    return 'just now';
  }
  if (seconds < 60) {
    return `${seconds}s ago`;
  }

  const minutes = Math.round(seconds / 60);
  if (minutes < 60) {
    return `${minutes}m ago`;
  }

  const hours = Math.round(minutes / 60);
  if (hours < 24) {
    return `${hours}h ago`;
  }

  const days = Math.round(hours / 24);
  if (days < 7) {
    return `${days}d ago`;
  }

  return new Date(timestamp).toLocaleDateString();
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return '?';
  }
  const first = parts[0]?.[0] ?? '';
  const last = parts.length > 1 ? parts[parts.length - 1]?.[0] ?? '' : '';
  return `${first}${last}`.toUpperCase();
}
