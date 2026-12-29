import { useEffect, useMemo, useState } from 'react';
import {
  getEffectiveDayEntry,
  getLeaderboard,
  getMonthCalendar,
  getMonthLabel,
  getMonthStats,
  getPenalty,
  getSubjectProgress,
  getTasks,
  subscribe,
} from './data/api';
import { configureApiClient } from './data/apiClient';
import { getAuth, logout } from './data/auth';
import { getEffectiveYearMonth } from './data/dateUtils';
import { unsubscribeThisDevice } from './data/push';
import type { AuthUser, DayEntry, GroupMonthStats, LeaderboardRow, PenaltyInfo, SubjectSlice, Task } from './data/types';
import type { View } from './views';
import { AnalyticsPage } from './components/AnalyticsPage';
import { AuthScreen } from './components/AuthScreen';
import { BottomNav } from './components/BottomNav';
import { DayEditModal } from './components/DayEditModal';
import { Header } from './components/Header';
import { HomePage } from './components/HomePage';
import { LeaderboardPage } from './components/LeaderboardPage';
import { Sidebar } from './components/Sidebar';
import { TasksPage } from './components/TasksPage';

function App() {
  const [user, setUser] = useState<AuthUser | null>(() => getAuth());
  const [waking, setWaking] = useState(false);

  const effective = getEffectiveYearMonth();
  const [year, setYear] = useState(effective.year);
  const [month, setMonth] = useState(effective.month);
  const [view, setView] = useState<View>('home');
  const [editingDay, setEditingDay] = useState<DayEntry | null>(null);
  const [version, setVersion] = useState(0);

  const [days, setDays] = useState<DayEntry[]>([]);
  const [stats, setStats] = useState<GroupMonthStats | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardRow[]>([]);
  const [subjectSlices, setSubjectSlices] = useState<SubjectSlice[]>([]);
  const [todayEntry, setTodayEntry] = useState<DayEntry | null>(null);
  const [penalty, setPenalty] = useState<PenaltyInfo | null>(null);
  const [tasks, setTasks] = useState<Task[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    configureApiClient({
      onUnauthorized: () => setUser(null),
      onWakingChange: setWaking,
    });
  }, []);

  useEffect(() => subscribe(() => setVersion((v) => v + 1)), []);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    setLoadError(null);

    Promise.all([
      getMonthCalendar(year, month),
      getMonthStats(year, month),
      getLeaderboard(year, month),
      getSubjectProgress(year, month),
      getEffectiveDayEntry(),
      getPenalty(year, month),
      getTasks(),
    ])
      .then(([d, s, l, sl, te, p, tk]) => {
        if (cancelled) return;
        setDays(d);
        setStats(s);
        setLeaderboard(l);
        setSubjectSlices(sl);
        setTodayEntry(te);
        setPenalty(p);
        setTasks(tk);
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(err instanceof Error ? err.message : 'Could not load your data.');
      });

    return () => {
      cancelled = true;
    };
  }, [user, year, month, version]);

  const monthLabel = useMemo(() => getMonthLabel(year, month), [year, month]);
  const tasksAvailable = tasks !== null;

  useEffect(() => {
    if (stats && view === 'tasks' && !tasksAvailable) setView('home');
  }, [stats, tasksAvailable, view]);

  function goToPrevMonth() {
    const d = new Date(year, month - 1, 1);
    setYear(d.getFullYear());
    setMonth(d.getMonth());
  }

  function goToNextMonth() {
    const d = new Date(year, month + 1, 1);
    setYear(d.getFullYear());
    setMonth(d.getMonth());
  }

  function handleDayClick(day: DayEntry) {
    setEditingDay(day);
  }

  function handleChange() {
    setVersion((v) => v + 1);
  }

  function handleLogout() {
    void unsubscribeThisDevice();
    logout();
    setUser(null);
    setStats(null);
    setDays([]);
    setLeaderboard([]);
    setSubjectSlices([]);
    setTodayEntry(null);
    setPenalty(null);
    setTasks(null);
  }

  const wakingBanner = waking && (
    <div className="fixed inset-x-0 top-0 z-[60] bg-navy px-4 py-2 text-center text-xs font-medium text-white/90">
      Waking up the server — this can take up to a minute on the first request.
    </div>
  );

  if (!user) {
    return (
      <>
        {wakingBanner}
        <AuthScreen onAuthed={setUser} />
      </>
    );
  }

  const ready = stats && todayEntry;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#ece7fb] via-[#e2ecfb] to-[#fbe6f4]">
      {wakingBanner}
      <div className="flex min-h-screen">
        <aside className="hidden w-64 shrink-0 md:block">
          <div className="sticky top-0 h-screen">
            <Sidebar view={view} onNavigate={setView} tasksAvailable={tasksAvailable} />
          </div>
        </aside>

        <main className="min-w-0 flex-1 px-4 py-5 pb-24 sm:px-6 sm:py-6 md:pb-6 lg:px-8">
          <div className="mx-auto flex max-w-[1400px] flex-col gap-5" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
            <Header user={user} onLogout={handleLogout} />

            {loadError && !ready && (
              <div className="rounded-3xl border border-priyanka/30 bg-priyanka/10 p-6 text-center text-sm font-medium text-priyanka">
                {loadError}
              </div>
            )}

            {!ready && !loadError && (
              <div className="flex flex-1 items-center justify-center py-24 text-sm text-navy/40">
                Loading your squad's progress...
              </div>
            )}

            {ready && (
              <>
                {view === 'home' && (
                  <HomePage
                    todayEntry={todayEntry}
                    currentUsername={user.username}
                    stats={stats}
                    year={year}
                    month={month}
                    monthLabel={monthLabel}
                    days={days}
                    onPrevMonth={goToPrevMonth}
                    onNextMonth={goToNextMonth}
                    onDayClick={handleDayClick}
                    onChange={handleChange}
                    tasks={tasksAvailable ? tasks : null}
                    onOpenTasks={() => setView('tasks')}
                  />
                )}

                {view === 'tasks' && tasksAvailable && (
                  <TasksPage tasks={tasks!} currentUsername={user.username} onChange={handleChange} />
                )}

                {view === 'leaderboard' && (
                  <LeaderboardPage
                    rows={leaderboard}
                    stats={stats}
                    penalty={penalty}
                    monthLabel={monthLabel}
                    onPrevMonth={goToPrevMonth}
                    onNextMonth={goToNextMonth}
                  />
                )}

                {view === 'analytics' && (
                  <AnalyticsPage
                    version={version}
                    stats={stats}
                    currentUsername={user.username}
                    subjectSlices={subjectSlices}
                    monthLabel={monthLabel}
                    onPrevMonth={goToPrevMonth}
                    onNextMonth={goToNextMonth}
                  />
                )}
              </>
            )}
          </div>
        </main>
      </div>

      <BottomNav view={view} onNavigate={setView} tasksAvailable={tasksAvailable} />

      {editingDay && (
        <DayEditModal
          day={editingDay}
          currentUsername={user.username}
          ownLeave={stats?.perPerson[user.username].leave ?? null}
          onClose={() => setEditingDay(null)}
          onChange={handleChange}
        />
      )}
    </div>
  );
}

export default App;
