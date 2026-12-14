import notifee, { AndroidImportance, AuthorizationStatus } from '@notifee/react-native';
import { Platform } from 'react-native';
import type { AlertNotification } from './types';

let channelId: string | undefined;
let permissionChecked = false;

async function ensurePermission(): Promise<boolean> {
  if (permissionChecked) {
    return true;
  }
  permissionChecked = true;
  const settings = await notifee.requestPermission();
  return settings.authorizationStatus >= AuthorizationStatus.AUTHORIZED;
}

/**
 * Shows a local "device" notification for a newly received trash alert.
 * This is a stand-in for push notifications until a real backend exists.
 */
export async function showTrashAlert(alert: AlertNotification): Promise<void> {
  try {
    const allowed = await ensurePermission();
    if (!allowed) {
      return;
    }

    if (Platform.OS === 'android' && !channelId) {
      channelId = await notifee.createChannel({
        id: 'trash-alerts',
        name: 'Trash alerts',
        importance: AndroidImportance.HIGH,
      });
    }

    await notifee.displayNotification({
      title: alert.title,
      body: alert.body,
      data: { trashId: alert.trashId, notificationId: alert.id },
      android: {
        channelId: channelId ?? 'trash-alerts',
        pressAction: { id: 'default' },
      },
      ios: { sound: 'default' },
    });
  } catch (error) {
    console.warn('[notifications] could not display alert', error);
  }
}
