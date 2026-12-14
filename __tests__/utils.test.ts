import {
  formatPercent,
  formatRelativeTime,
  initials,
  statusForFill,
} from '../src/utils';

describe('statusForFill', () => {
  it('maps fill levels to the four statuses', () => {
    expect(statusForFill(0)).toBe('empty');
    expect(statusForFill(5)).toBe('empty');
    expect(statusForFill(5.1)).toBe('ok');
    expect(statusForFill(79.9)).toBe('ok');
    expect(statusForFill(80)).toBe('almost_full');
    expect(statusForFill(94.9)).toBe('almost_full');
    expect(statusForFill(95)).toBe('full');
    expect(statusForFill(100)).toBe('full');
  });
});

describe('formatPercent', () => {
  it('rounds and clamps values', () => {
    expect(formatPercent(0)).toBe('0%');
    expect(formatPercent(81.5)).toBe('82%');
    expect(formatPercent(140)).toBe('100%');
    expect(formatPercent(-5)).toBe('0%');
    expect(formatPercent(Number.NaN)).toBe('0%');
  });
});

describe('initials', () => {
  it('builds up to two letters', () => {
    expect(initials('Ari Wibowo')).toBe('AW');
    expect(initials('dewi')).toBe('D');
    expect(initials('  ')).toBe('?');
  });
});

describe('formatRelativeTime', () => {
  const now = Date.parse('2026-01-01T12:00:00Z');

  it('formats recent and older timestamps', () => {
    expect(formatRelativeTime('2026-01-01T11:59:50Z', now)).toBe('just now');
    expect(formatRelativeTime('2026-01-01T11:55:00Z', now)).toBe('5m ago');
    expect(formatRelativeTime('2026-01-01T09:00:00Z', now)).toBe('3h ago');
    expect(formatRelativeTime('2025-12-30T12:00:00Z', now)).toBe('2d ago');
    expect(formatRelativeTime('not-a-date', now)).toBe('unknown');
  });
});
