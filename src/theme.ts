import type { TrashStatus } from './types';

export const colors = {
  background: '#F4F7F3',
  surface: '#FFFFFF',
  surfaceMuted: '#EDF2EC',
  border: '#DFE7DD',
  text: '#11211A',
  textMuted: '#5B6E63',
  primary: '#1F7A4D',
  primaryDark: '#155C39',
  primarySoft: '#E2F2E8',
  danger: '#B4292F',
  shadow: '#0B1F16',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 18,
  pill: 999,
};

export const cardShadow = {
  shadowColor: colors.shadow,
  shadowOpacity: 0.07,
  shadowRadius: 10,
  shadowOffset: { width: 0, height: 4 },
  elevation: 2,
};

export type StatusPalette = { fg: string; bg: string; label: string };

const palette: Record<TrashStatus, StatusPalette> = {
  empty: { fg: '#3B6EA5', bg: '#E7F0FA', label: 'Empty' },
  ok: { fg: '#1F7A4D', bg: '#E2F2E8', label: 'In use' },
  almost_full: { fg: '#9A5B00', bg: '#FFF0D6', label: 'Almost full' },
  full: { fg: '#B4292F', bg: '#FBE8E9', label: 'Full' },
};

export function statusPalette(status: TrashStatus): StatusPalette {
  return palette[status] ?? palette.ok;
}
