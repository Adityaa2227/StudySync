import { api, ApiError } from './apiClient';

export type PushSupport = 'unsupported' | 'ios-needs-install' | 'blocked' | 'off' | 'on';

function isIOS(): boolean {
  return /iPad|iPhone|iPod/.test(navigator.userAgent) && !('MSStream' in window);
}

function isStandalone(): boolean {
  return (
    window.matchMedia?.('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function hasPushApi(): boolean {
  return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
}

function urlBase64ToUint8Array(base64: string): Uint8Array<ArrayBuffer> {
  const padding = '='.repeat((4 - (base64.length % 4)) % 4);
  const base64Safe = (base64 + padding).replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(base64Safe);
  const output = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) output[i] = raw.charCodeAt(i);
  return output;
}

let cachedPublicKey: string | null | undefined;

/** Returns null (and caches it) if the backend's push routes aren't live yet (404). */
async function getPushPublicKey(): Promise<string | null> {
  if (cachedPublicKey !== undefined) return cachedPublicKey;
  try {
    const { publicKey } = await api.get<{ publicKey: string }>('/push/public-key');
    cachedPublicKey = publicKey;
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) {
      cachedPublicKey = null;
    } else {
      throw err;
    }
  }
  return cachedPublicKey;
}

/** Whether the "Turn on notifications" control should render at all. On an iPhone that
 * hasn't installed the app yet, PushManager doesn't exist no matter what the backend
 * supports — show the control anyway so NotificationsPanel can explain the install step,
 * rather than hiding it as if notifications were never coming. */
export async function isPushAvailable(): Promise<boolean> {
  if (isIOS() && !isStandalone()) return true;
  if (!hasPushApi()) return false;
  const key = await getPushPublicKey();
  return key !== null;
}

export async function getPushStatus(): Promise<PushSupport> {
  if (isIOS() && !isStandalone()) return 'ios-needs-install';
  if (!hasPushApi()) return 'unsupported';
  if (Notification.permission === 'denied') return 'blocked';
  const reg = await navigator.serviceWorker.ready.catch(() => null);
  if (!reg) return 'off';
  const sub = await reg.pushManager.getSubscription();
  return sub ? 'on' : 'off';
}

export async function enablePush(): Promise<void> {
  const publicKey = await getPushPublicKey();
  if (!publicKey) throw new Error('Push notifications are not available yet.');
  const permission = await Notification.requestPermission();
  if (permission !== 'granted') throw new Error('Notification permission was not granted.');
  const reg = await navigator.serviceWorker.ready;
  const sub = await reg.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: urlBase64ToUint8Array(publicKey),
  });
  await api.post('/push/subscribe', sub.toJSON());
}

export async function disablePush(): Promise<void> {
  if (!('serviceWorker' in navigator)) return;
  const reg = await navigator.serviceWorker.ready.catch(() => null);
  if (!reg) return;
  const sub = await reg.pushManager.getSubscription();
  if (!sub) return;
  await api.delete('/push/subscribe', { endpoint: sub.endpoint }).catch(() => {});
  await sub.unsubscribe();
}

/** Called on logout, so the next person to log in on this device doesn't inherit reminders. */
export async function unsubscribeThisDevice(): Promise<void> {
  try {
    await disablePush();
  } catch {
    // best effort — logging out should never be blocked by this
  }
}
