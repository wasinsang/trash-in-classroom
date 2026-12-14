import { Platform } from 'react-native';

/**
 * Leave empty to use the emulator defaults. For a physical device set this to
 * the LAN IP printed by the mock API (e.g. '192.168.1.20').
 */
const LAN_IP = '';

const PORT = 4000;

export const API_BASE_URL = LAN_IP
  ? `http://${LAN_IP}:${PORT}`
  : Platform.select({
      android: `http://10.0.2.2:${PORT}`,
      default: `http://localhost:${PORT}`,
    });

export const POLL_INTERVAL_MS = 15_000;
export const WARNING_THRESHOLD = 80;
export const FULL_THRESHOLD = 95;
export const EMPTY_THRESHOLD = 5;
