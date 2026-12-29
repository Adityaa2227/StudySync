import { PEOPLE_BY_ID } from '../data/people';
import { Avatar } from './ui/Avatar';

interface HeaderProps {
  monthLabel: string;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onOpenMenu: () => void;
}

export function Header({ monthLabel, onPrevMonth, onNextMonth, onOpenMenu }: HeaderProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMenu}
          aria-label="Open menu"
          className="rounded-xl border border-white/60 bg-white/50 p-2.5 text-navy shadow-sm md:hidden"
        >
          ☰
        </button>
        <div>
          <h1 className="font-heading text-xl font-bold text-navy sm:text-2xl">
            Hey Study Squad! ✨
          </h1>
          <p className="mt-0.5 text-sm font-medium text-navy/60">
            Small steps. Big results. 💪
          </p>
        </div>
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
          <span className="min-w-[88px] text-center text-sm font-semibold text-navy">
            {monthLabel}
          </span>
          <button
            onClick={onNextMonth}
            aria-label="Next month"
            className="flex h-6 w-6 items-center justify-center rounded-full text-navy/60 hover:bg-navy/10"
          >
            ›
          </button>
        </div>

        <button
          aria-label="Notifications"
          className="relative flex h-10 w-10 items-center justify-center rounded-full border border-white/60 bg-white/60 text-lg shadow-sm backdrop-blur"
        >
          🔔
          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-priyanka" />
        </button>

        <Avatar person={PEOPLE_BY_ID.aditya} size={40} ring />

        <p className="hidden font-hand text-xl text-navy/70 lg:block">You got this!</p>
      </div>
    </div>
  );
}
