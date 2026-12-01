import { playChime } from './webAudio';

export const REMINDERS_STORAGE_KEY = 'planetai_reminders_v1';
export const ALERTS_ENABLED_STORAGE_KEY = 'planetai_alerts_enabled_v1';
const REMINDERS_CHANGE_EVENT = 'planetai-reminders-changed';
const ALERTS_CHANGE_EVENT = 'planetai-alerts-changed';

export interface ReminderItem {
  id: string;
  title: string;
  dueAtMs: number;
  createdAtMs: number;
  delayMinutes: number;
  source?: string;
}

export interface ReminderToastPayload {
  id: string;
  title: string;
  body: string;
  firedAtMs: number;
}

export type NotificationPermissionState =
  | NotificationPermission
  | 'unsupported';

type ReminderToastListener = (payload: ReminderToastPayload) => void;
const toastListeners = new Set<ReminderToastListener>();

export function subscribeReminderToast(
  listener: ReminderToastListener
): () => void {
  toastListeners.add(listener);
  return () => {
    toastListeners.delete(listener);
  };
}

function emitReminderToast(payload: ReminderToastPayload): void {
  toastListeners.forEach((listener) => {
    try {
      listener(payload);
    } catch {
      // Ignore individual listener errors
    }
  });
}

function dispatchWindowEvent(name: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.dispatchEvent(new CustomEvent(name));
  } catch {
    // Ignore event dispatch errors
  }
}

export function getNotificationPermissionState(): NotificationPermissionState {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

/**
 * User-initiated browser notification permission request.
 * Never call automatically on page load.
 */
export async function requestNotificationPermission(): Promise<NotificationPermissionState> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  if (Notification.permission === 'granted') {
    return 'granted';
  }
  if (Notification.permission === 'denied') {
    return 'denied';
  }
  try {
    const result = await Notification.requestPermission();
    return result;
  } catch {
    return Notification.permission || 'default';
  }
}

export function getAlertsEnabled(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(ALERTS_ENABLED_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export function setAlertsEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ALERTS_ENABLED_STORAGE_KEY, enabled ? '1' : '0');
  } catch {
    // Ignore storage errors
  }
  dispatchWindowEvent(ALERTS_CHANGE_EVENT);
}

export function subscribeAlertsEnabled(
  listener: (enabled: boolean) => void
): () => void {
  if (typeof window === 'undefined') return () => {};
  const handleSync = () => listener(getAlertsEnabled());
  const handleStorage = (e: StorageEvent) => {
    if (e.key === ALERTS_ENABLED_STORAGE_KEY) {
      listener(getAlertsEnabled());
    }
  };
  window.addEventListener(ALERTS_CHANGE_EVENT, handleSync);
  window.addEventListener('storage', handleStorage);
  return () => {
    window.removeEventListener(ALERTS_CHANGE_EVENT, handleSync);
    window.removeEventListener('storage', handleStorage);
  };
}

function readRemindersFromStorage(): ReminderItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(REMINDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is ReminderItem =>
        Boolean(item) &&
        typeof item.id === 'string' &&
        typeof item.title === 'string' &&
        typeof item.dueAtMs === 'number' &&
        Number.isFinite(item.dueAtMs)
    );
  } catch {
    return [];
  }
}

function writeRemindersToStorage(items: ReminderItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(REMINDERS_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage errors
  }
  dispatchWindowEvent(REMINDERS_CHANGE_EVENT);
}

export function getActiveReminders(): ReminderItem[] {
  return readRemindersFromStorage().sort((a, b) => a.dueAtMs - b.dueAtMs);
}

export function subscribeActiveReminders(
  listener: (reminders: ReminderItem[]) => void
): () => void {
  if (typeof window === 'undefined') return () => {};
  const handleSync = () => listener(getActiveReminders());
  const handleStorage = (e: StorageEvent) => {
    if (e.key === REMINDERS_STORAGE_KEY) {
      listener(getActiveReminders());
    }
  };
  window.addEventListener(REMINDERS_CHANGE_EVENT, handleSync);
  window.addEventListener('storage', handleStorage);
  return () => {
    window.removeEventListener(REMINDERS_CHANGE_EVENT, handleSync);
    window.removeEventListener('storage', handleStorage);
  };
}

export function scheduleReminder(options: {
  title: string;
  delayMinutes: number;
  source?: string;
  requestPermission?: boolean;
}): ReminderItem {
  const safeMinutes = Math.max(1, Math.round(options.delayMinutes));
  const now = Date.now();
  const cleanTitle = options.title.trim() || 'PlanetAI Hub task check-in';
  const item: ReminderItem = {
    id: `rem-${now}-${Math.random().toString(36).slice(2, 7)}`,
    title: cleanTitle,
    dueAtMs: now + safeMinutes * 60_000,
    createdAtMs: now,
    delayMinutes: safeMinutes,
    source: options.source,
  };

  const current = readRemindersFromStorage();
  writeRemindersToStorage([...current, item]);

  if (options.requestPermission !== false) {
    const perm = getNotificationPermissionState();
    if (perm === 'default') {
      void requestNotificationPermission();
    }
  }

  return item;
}

export function removeReminder(id: string): ReminderItem[] {
  const next = readRemindersFromStorage().filter((item) => item.id !== id);
  writeRemindersToStorage(next);
  return next;
}

export function clearAllReminders(): void {
  writeRemindersToStorage([]);
}

export function triggerAlertDelivery(
  title: string,
  body: string,
  options?: { skipSound?: boolean }
): void {
  if (!options?.skipSound) {
    playChime('pomodoro');
  }

  emitReminderToast({
    id: `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title,
    body,
    firedAtMs: Date.now(),
  });

  if (
    typeof window !== 'undefined' &&
    'Notification' in window &&
    Notification.permission === 'granted'
  ) {
    try {
      new Notification(title, {
        body,
        tag: `planetai-reminder-${Date.now()}`,
      });
    } catch {
      // Ignore Notification constructor errors in restricted webviews
    }
  }
}

export function checkDueReminders(): ReminderItem[] {
  const now = Date.now();
  const all = readRemindersFromStorage();
  if (all.length === 0) return [];

  const due: ReminderItem[] = [];
  const pending: ReminderItem[] = [];

  for (const item of all) {
    if (item.dueAtMs <= now) {
      due.push(item);
    } else {
      pending.push(item);
    }
  }

  if (due.length === 0) return [];

  writeRemindersToStorage(pending);

  for (const item of due) {
    const body = item.source
      ? `${item.title} (${item.source})`
      : item.title;
    triggerAlertDelivery('PlanetAI Hub Reminder', body);
  }

  return due;
}

export function formatReminderRemaining(dueAtMs: number): string {
  const diffMs = Math.max(0, dueAtMs - Date.now());
  const totalMins = Math.ceil(diffMs / 60_000);
  if (totalMins <= 1) return 'in <1 min';
  if (totalMins < 60) return `in ${totalMins} min`;
  const hrs = Math.floor(totalMins / 60);
  const remMins = totalMins % 60;
  if (remMins === 0) return `in ${hrs}h`;
  return `in ${hrs}h ${remMins}m`;
}

export function parseReminderCommand(rawInput: string): {
  title: string;
  delayMinutes: number;
} {
  const trimmed = rawInput.trim();
  let delayMinutes = 30;
  let working = trimmed;

  // Check "half an hour"
  if (/\bhalf\s+an\s+hour\b/i.test(working)) {
    delayMinutes = 30;
    working = working.replace(/\b(?:in\s+)?half\s+an\s+hour\b/gi, '');
  } else {
    const timeRegex =
      /\b(?:in|after)?\s*(\d+(?:\.\d+)?)\s*(hours?|hrs?|hr|h|minutes?|mins?|min|m)\b/i;
    const match = working.match(timeRegex);
    if (match) {
      const value = Number.parseFloat(match[1]);
      const unit = match[2].toLowerCase();
      if (Number.isFinite(value) && value > 0) {
        delayMinutes = unit.startsWith('h')
          ? Math.max(1, Math.round(value * 60))
          : Math.max(1, Math.round(value));
      }
      working = working.replace(timeRegex, ' ');
    }
  }

  // Strip command prefixes cleanly to isolate the task label
  working = working
    .replace(
      /^(?:please\s+)?(?:can\s+you\s+)?(?:remind\s+me\s+to|remind\s+me\s+about|remind\s+me|set\s+a\s+reminder\s+to|set\s+a\s+reminder\s+for|set\s+a\s+reminder|schedule\s+a\s+reminder\s+to|schedule\s+a\s+reminder\s+for|schedule\s+a\s+reminder|create\s+a\s+reminder\s+to|create\s+a\s+reminder\s+for|create\s+a\s+reminder|add\s+a\s+reminder\s+to|add\s+a\s+reminder)\b/i,
      ''
    )
    .replace(/^(?:to|for|about)\s+/i, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/^[\s,.;:-]+|[\s,.;:-]+$/g, '');

  const title = working || 'Check in on your task';
  return { title, delayMinutes };
}
