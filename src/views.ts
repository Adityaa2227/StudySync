export type View = 'home' | 'leaderboard' | 'analytics';

export const NAV_ITEMS: { view: View; label: string; icon: string }[] = [
  { view: 'home', label: 'Home', icon: '🏠' },
  { view: 'leaderboard', label: 'Leaderboard', icon: '🏆' },
  { view: 'analytics', label: 'Analytics', icon: '📈' },
];
