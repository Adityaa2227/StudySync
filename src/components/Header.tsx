import { useEffect, useState } from 'react';
import { useInstallPrompt } from '../hooks/useInstallPrompt';
import { PEOPLE_BY_ID } from '../data/people';
import { isPushAvailable } from '../data/push';
import type { AuthUser } from '../data/types';
import { NotificationsPanel } from './NotificationsPanel';
import { Avatar } from './ui/Avatar';

interface HeaderProps {
  monthLabel: string;
  user: AuthUser;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onLogout: () => void;
}

export function Header({ monthLabel, user, onPrevMonth, onNextMonth, onLogout }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [bellAvailable, setBellAvailable] = useState(false);
  const person = PEOPLE_BY_ID[user.username];
  const { canPromptInstall, showIOSHint, promptInstall } = useInstallPrompt();

  useEffect(() => {
    let cancelled = false;
    isPushAvailable().then((ok) => {
      if (!cancelled) setBellAvailable(ok);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 className="font-heading text-xl font-bold text-navy sm:text-2xl">Hey {user.name}! ✨</h1>
        <p className="mt-0.5 text-sm font-medium text-navy/60">Small steps. Big results. 💪</p>
      </div>

      <div className="flex items-center gap-3 sm:gap-4">
        <div className="flex items-center gap-1 rounded-full border border-white/60 bg-white/60 px-2 py-1.5 shadow-sm backdrop-blur">
          <button
            onClick={onPrevMonth}
            aria-label="Previous month"
            className="flex h-6 w-6 items-center justify-center rounded-full text-navy/60 hover:bg-navy/10"
          >
            ‹
          </button>
          <span className="min-w-[88px] text-center text-sm font-semibold text-navy">{monthLabel}</span>
          <button
            onClick={onNextMonth}
            aria-label="Next month"
            className="flex h-6 w-6 items-center justify-center rounded-full text-navy/60 hover:bg-navy/10"
          >
            ›
          </button>
        </div>

        {bellAvailable && (
          <div className="relative">
            <button
              onClick={() => setNotificationsOpen((v) => !v)}
              aria-label="Notifications"
              className="relative flex h-10 w-10 items-center justify-center rounded-full border border-white/60 bg-white/60 text-lg shadow-sm backdrop-blur"
            >
              🔔
            </button>
            {notificationsOpen && <NotificationsPanel onClose={() => setNotificationsOpen(false)} />}
          </div>
        )}

        <div className="relative">
          <button onClick={() => setMenuOpen((v) => !v)} aria-label="Account menu">
            <Avatar person={person} size={40} ring />
          </button>
          {menuOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
              <div className="absolute right-0 z-20 mt-2 w-48 rounded-2xl border border-white/60 bg-white p-2 shadow-xl">
                <p className="px-2 py-1 text-xs font-medium text-navy/50">Signed in as {person.name}</p>
                {canPromptInstall && (
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      promptInstall();
                    }}
                    className="mt-1 w-full rounded-xl px-2 py-1.5 text-left text-sm font-semibold text-navy hover:bg-navy/5"
                  >
                    Install app
                  </button>
                )}
                {showIOSHint && (
                  <p className="mt-1 px-2 py-1 text-xs text-navy/40">
                    To install: tap Share, then "Add to Home Screen".
                  </p>
                )}
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    onLogout();
                  }}
                  className="mt-1 w-full rounded-xl px-2 py-1.5 text-left text-sm font-semibold text-priyanka hover:bg-priyanka/10"
                >
                  Log out
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
