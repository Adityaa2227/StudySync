import { PEOPLE } from '../data/people';
import { Avatar } from './ui/Avatar';

const NAV_ITEMS = [
  { label: 'Dashboard', icon: '📊', active: true },
  { label: 'Daily Planner', icon: '📅', active: false },
  { label: 'Leaderboard', icon: '🏆', active: false },
  { label: 'Analytics', icon: '📈', active: false },
  { label: 'Goals', icon: '🎯', active: false },
];

interface SidebarProps {
  onClose?: () => void;
}

export function Sidebar({ onClose }: SidebarProps) {
  return (
    <div className="flex h-full w-full flex-col bg-navy px-5 py-6 text-white">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="text-2xl">📖</span>
          <div>
            <p className="font-heading text-lg font-semibold leading-tight">StudySync</p>
            <p className="text-[11px] tracking-wide text-white/50">Plan · Study · Grow</p>
          </div>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            aria-label="Close menu"
            className="rounded-full p-1.5 text-white/60 hover:bg-white/10 hover:text-white md:hidden"
          >
            ✕
          </button>
        )}
      </div>

      <nav className="mt-8 flex flex-col gap-1">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.label}
            className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition-colors ${
              item.active
                ? 'bg-white/15 text-white shadow-inner'
                : 'text-white/60 hover:bg-white/5 hover:text-white/90'
            }`}
          >
            <span className="text-base">{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>

      <div className="mt-8">
        <p className="px-1 text-[11px] font-semibold uppercase tracking-wider text-white/40">
          Our Squad
        </p>
        <div className="mt-3 flex flex-col gap-2.5">
          {PEOPLE.map((person) => (
            <div key={person.id} className="flex items-center gap-2.5 px-1">
              <Avatar person={person} size={28} />
              <span className="text-sm text-white/80">{person.name}</span>
              <span
                className="ml-auto h-2 w-2 rounded-full"
                style={{ backgroundColor: person.color }}
              />
            </div>
          ))}
        </div>
      </div>

      <div className="mt-auto flex flex-col items-center pt-8 text-center">
        <span className="text-4xl">😴🐱</span>
        <span className="-mt-1 text-xl">📚📚📚</span>
        <p className="mt-2 font-hand text-2xl text-white/70">Together Stronger</p>
      </div>
    </div>
  );
}
