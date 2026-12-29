import { useEffect, useState } from 'react';
import { disablePush, enablePush, getPushStatus, isPushAvailable, type PushSupport } from '../data/push';

interface NotificationsPanelProps {
  onClose: () => void;
}

export function NotificationsPanel({ onClose }: NotificationsPanelProps) {
  const [available, setAvailable] = useState<boolean | null>(null);
  const [status, setStatus] = useState<PushSupport>('off');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    isPushAvailable().then(async (ok) => {
      if (cancelled) return;
      setAvailable(ok);
      if (ok) setStatus(await getPushStatus());
    });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleToggle() {
    setBusy(true);
    setError(null);
    try {
      if (status === 'on') {
        await disablePush();
        setStatus('off');
      } else {
        await enablePush();
        setStatus('on');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
      setStatus(await getPushStatus());
    } finally {
      setBusy(false);
    }
  }

  if (available === null) return null;
  if (!available) return null;

  return (
    <>
      <div className="fixed inset-0 z-10" onClick={onClose} />
      <div className="fixed inset-x-4 top-20 z-20 rounded-2xl border border-white/60 bg-white p-4 shadow-xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-64">
        <p className="font-heading text-sm font-bold text-navy">Notifications</p>

        {status === 'ios-needs-install' && (
          <p className="mt-2 text-xs text-navy/50">
            On iPhone, add StudySync to your Home Screen first (tap Share, then "Add to Home Screen") to turn on notifications.
          </p>
        )}

        {status === 'blocked' && (
          <p className="mt-2 text-xs text-navy/50">
            Notifications are blocked for this site. Allow them from your browser's site settings, then reopen this menu.
          </p>
        )}

        {(status === 'on' || status === 'off') && (
          <>
            <p className="mt-1.5 text-xs text-navy/50">
              {status === 'on'
                ? 'Get a nudge when a squad-mate logs, and reminders to log DSA yourself.'
                : "Turn these on to get nudges and reminders — we'll ask your browser's permission."}
            </p>
            <button
              onClick={handleToggle}
              disabled={busy}
              className={`mt-3 w-full rounded-xl py-2 text-sm font-semibold transition disabled:opacity-60 ${
                status === 'on' ? 'bg-priyanka/10 text-priyanka hover:bg-priyanka/20' : 'bg-navy text-white hover:bg-navy-light'
              }`}
            >
              {busy ? 'Please wait...' : status === 'on' ? 'Turn off notifications' : 'Turn on notifications'}
            </button>
          </>
        )}

        {error && <p className="mt-2 text-xs font-medium text-priyanka">{error}</p>}
      </div>
    </>
  );
}
