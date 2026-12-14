import { API_BASE_URL } from './config';
import type {
  AlertNotification,
  DashboardStats,
  LoginResponse,
  TrashBin,
  User,
} from './types';

type RequestOptions = {
  method?: string;
  token?: string | null;
  body?: unknown;
  form?: FormData;
};

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', token, body, form } = options;
  const headers: Record<string, string> = { Accept: 'application/json' };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let payload: FormData | string | undefined;
  if (form) {
    payload = form;
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, { method, headers, body: payload });
  } catch {
    throw new ApiError(
      `Cannot reach the mock API at ${API_BASE_URL}. Start it with "npm start" in trash-in-classroom-api.`,
      0,
    );
  }

  const text = await response.text();
  let data: Record<string, unknown> = {};
  if (text) {
    try {
      const parsed: unknown = JSON.parse(text);
      if (parsed && typeof parsed === 'object') {
        data = parsed as Record<string, unknown>;
      }
    } catch {
      data = {};
    }
  }

  if (!response.ok) {
    const message =
      typeof data.error === 'string' ? data.error : `Request failed (${response.status})`;
    throw new ApiError(message, response.status);
  }

  return data as T;
}

export function resolveAssetUrl(path: string | null | undefined): string | null {
  if (!path) {
    return null;
  }
  return /^https?:\/\//.test(path) ? path : `${API_BASE_URL}${path}`;
}

export function login(username: string, password: string): Promise<LoginResponse> {
  return request<LoginResponse>('/api/auth/login', {
    method: 'POST',
    body: { username, password },
  });
}

export function fetchMe(token: string): Promise<{ user: User }> {
  return request<{ user: User }>('/api/auth/me', { token });
}

export type ProfilePatch = {
  name?: string;
  email?: string;
  phone?: string;
  className?: string;
};

export function updateProfile(token: string, patch: ProfilePatch): Promise<{ user: User }> {
  return request<{ user: User }>('/api/me', { method: 'PATCH', token, body: patch });
}

export type UploadAsset = {
  uri: string;
  fileName?: string | null;
  type?: string | null;
};

export function uploadAvatar(token: string, asset: UploadAsset): Promise<{ user: User }> {
  const form = new FormData();
  form.append('avatar', {
    uri: asset.uri,
    name: asset.fileName ?? 'avatar.jpg',
    type: asset.type ?? 'image/jpeg',
  } as unknown as Blob);

  return request<{ user: User }>('/api/me/avatar', { method: 'POST', token, form });
}

export type DashboardResponse = {
  bins: TrashBin[];
  stats: DashboardStats;
};

export function fetchDashboard(token: string): Promise<DashboardResponse> {
  return request<DashboardResponse>('/api/trash/dashboard', { token });
}

export type NotificationsResponse = {
  notifications: AlertNotification[];
  unreadCount: number;
};

export function fetchNotifications(token: string): Promise<NotificationsResponse> {
  return request<NotificationsResponse>('/api/notifications', { token });
}

export function markNotificationRead(
  token: string,
  id: string,
): Promise<{ notification: AlertNotification }> {
  return request<{ notification: AlertNotification }>(
    `/api/notifications/${encodeURIComponent(id)}/read`,
    { method: 'POST', token },
  );
}

export function markAllNotificationsRead(token: string): Promise<{ ok: boolean }> {
  return request<{ ok: boolean }>('/api/notifications/read-all', {
    method: 'POST',
    token,
  });
}

export function emptyTrashBin(token: string, id: string): Promise<{ bin: TrashBin }> {
  return request<{ bin: TrashBin }>(`/api/trash/${encodeURIComponent(id)}/empty`, {
    method: 'POST',
    token,
  });
}

export type SimulateTickResponse = {
  addedFill: number | string;
  warnings: AlertNotification[];
  bins: TrashBin[];
};

export function advanceMockSensors(
  token: string,
  amount: number,
): Promise<SimulateTickResponse> {
  return request<SimulateTickResponse>('/api/simulate/tick', {
    method: 'POST',
    token,
    body: { amount },
  });
}

export function resetMockData(token: string): Promise<{ ok: boolean; bins: TrashBin[] }> {
  return request<{ ok: boolean; bins: TrashBin[] }>('/api/simulate/reset', {
    method: 'POST',
    token,
  });
}
