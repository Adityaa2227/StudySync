export type View = 'dashboard' | 'planner' | 'leaderboard' | 'analytics' | 'goals';

export const NAV_ITEMS: { view: View; label: string; icon: string }[] = [
  { view: 'dashboard', label: 'Dashboard', icon: '📊' },
  { view: 'planner', label: 'Daily Planner', icon: '📅' },
  { view: 'leaderboard', label: 'Leaderboard', icon: '🏆' },
  { view: 'analytics', label: 'Analytics', icon: '📈' },
  { view: 'goals', label: 'Goals', icon: '🎯' },
];
