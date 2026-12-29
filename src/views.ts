export type View = 'home' | 'tasks' | 'leaderboard' | 'analytics';

interface NavItem {
  view: View;
  label: string;
  icon: string;
}

const ALL_NAV_ITEMS: NavItem[] = [
  { view: 'home', label: 'Home', icon: '🏠' },
  { view: 'tasks', label: 'Tasks', icon: '✅' },
  { view: 'leaderboard', label: 'Leaderboard', icon: '🏆' },
  { view: 'analytics', label: 'Analytics', icon: '📈' },
];

/** Tasks is left out entirely while the backend's /tasks route isn't live yet. */
export function getNavItems(tasksAvailable: boolean): NavItem[] {
  return tasksAvailable ? ALL_NAV_ITEMS : ALL_NAV_ITEMS.filter((item) => item.view !== 'tasks');
}
