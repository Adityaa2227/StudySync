interface MonthSwitcherProps {
  monthLabel: string;
  onPrevMonth: () => void;
  onNextMonth: () => void;
}

export function MonthSwitcher({ monthLabel, onPrevMonth, onNextMonth }: MonthSwitcherProps) {
  return (
    <div className="flex items-center gap-1 rounded-full border border-navy/10 bg-white/70 px-2 py-1">
      <button
        onClick={onPrevMonth}
        aria-label="Previous month"
        className="flex h-8 w-8 items-center justify-center rounded-full text-navy/60 hover:bg-navy/10 sm:h-6 sm:w-6"
      >
        ‹
      </button>
      <span className="min-w-[76px] text-center text-sm font-semibold text-navy sm:min-w-[88px]">{monthLabel}</span>
      <button
        onClick={onNextMonth}
        aria-label="Next month"
        className="flex h-8 w-8 items-center justify-center rounded-full text-navy/60 hover:bg-navy/10 sm:h-6 sm:w-6"
      >
        ›
      </button>
    </div>
  );
}
