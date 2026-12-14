export type Role = 'admin' | 'teacher' | string;

export type User = {
  id: string;
  username: string;
  role: Role;
  name: string;
  email: string;
  phone: string;
  className: string;
  avatarUrl: string | null;
  createdAt: string;
};

export type TrashStatus = 'empty' | 'ok' | 'almost_full' | 'full';

export type TrashLocation = {
  building: string;
  floor: number | null;
  room: string;
};

export type TrashBin = {
  id: string;
  code: string;
  name: string;
  location: TrashLocation;
  locationLabel: string;
  picId: string;
  pic: User | null;
  fillPercent: number;
  status: TrashStatus;
  autoFill: boolean;
  warnedAt: string | null;
  lastEmptiedAt: string;
  updatedAt: string;
};

export type DashboardStats = {
  total: number;
  empty: number;
  ok: number;
  almost_full: number;
  full: number;
  needsAttention: number;
  averageFill: number;
};

export type NotificationTrash = {
  id: string;
  code: string;
  name: string;
  locationLabel: string;
  fillPercent: number;
  status: TrashStatus;
};

export type AlertNotification = {
  id: string;
  trashId: string;
  type: string;
  level: number;
  title: string;
  body: string;
  createdAt: string;
  readBy: string[];
  read: boolean;
  resolvedAt?: string;
  trash: NotificationTrash | null;
};

export type LoginResponse = { token: string; user: User };
