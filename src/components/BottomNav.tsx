import { getNavItems, type View } from '../views';

interface BottomNavProps {
  view: View;
  onNavigate: (view: View) => void;
  tasksAvailable: boolean;
}

export function BottomNav({ view, onNavigate, tasksAvailable }: BottomNavProps) {
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 flex border-t border-navy/10 bg-white/90 backdrop-blur-xl md:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      {getNavItems(tasksAvailable).map((item) => (
        <button
          key={item.view}
          onClick={() => onNavigate(item.view)}
          className={`flex min-h-[56px] flex-1 flex-col items-center justify-center gap-0.5 text-xs font-medium transition-colors ${
            view === item.view ? 'text-priyanka' : 'text-navy/50'
          }`}
        >
          <span className="text-lg">{item.icon}</span>
          {item.label}
        </button>
      ))}
    </nav>
  );
}
