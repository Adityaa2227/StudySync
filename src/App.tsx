import { useEffect, useMemo, useState } from 'react';
import {
  getLeaderboard,
  getMonthCalendar,
  getMonthLabel,
  getMonthStats,
  getSubjectProgress,
  getTodayGoalStatus,
  subscribe,
} from './data/api';
import { configureApiClient } from './data/apiClient';
import { getAuth, logout } from './data/auth';
import type { AuthUser, DayEntry, GroupMonthStats, LeaderboardRow, PersonId, SubjectSlice } from './data/types';
import type { View } from './views';
import { AuthScreen } from './components/AuthScreen';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { StatsRow } from './components/StatsRow';
import { DailyPlanner } from './components/DailyPlanner';
import { Leaderboard } from './components/Leaderboard';
import { YourStreaks } from './components/YourStreaks';
import { StudyHoursTrend } from './components/StudyHoursTrend';
import { SubjectProgress } from './components/SubjectProgress';
import { DailyGoalProgress } from './components/DailyGoalProgress';
import { DreamBigCard } from './components/DreamBigCard';
import { DayEditModal } from './components/DayEditModal';

interface TodayGoal {
  count: number;
  total: number;
  perPerson: Record<PersonId, boolean>;
}

function App() {
  const today = new Date();
  const [user, setUser] = useState<AuthUser | null>(() => getAuth());
  const [waking, setWaking] = useState(false);

  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [menuOpen, setMenuOpen] = useState(false);
  const [view, setView] = useState<View>('dashboard');
  const [editingDay, setEditingDay] = useState<DayEntry | null>(null);
  const [version, setVersion] = useState(0);

  const [days, setDays] = useState<DayEntry[]>([]);
  const [stats, setStats] = useState<GroupMonthStats | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardRow[]>([]);
  const [subjectSlices, setSubjectSlices] = useState<SubjectSlice[]>([]);
  const [todayGoal, setTodayGoal] = useState<TodayGoal | null>(null);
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
      getTodayGoalStatus(year, month),
    ])
      .then(([d, s, l, sl, tg]) => {
        if (cancelled) return;
        setDays(d);
        setStats(s);
        setLeaderboard(l);
        setSubjectSlices(sl);
        setTodayGoal(tg);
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

  function navigate(next: View) {
    setView(next);
    setMenuOpen(false);
  }

  function handleDayClick(day: DayEntry) {
    setEditingDay(day);
  }

  function handleLogout() {
    logout();
    setUser(null);
    setStats(null);
    setDays([]);
    setLeaderboard([]);
    setSubjectSlices([]);
    setTodayGoal(null);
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

  const ready = stats && todayGoal;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#ece7fb] via-[#e2ecfb] to-[#fbe6f4]">
      {wakingBanner}
      <div className="flex min-h-screen">
        <aside className="hidden w-64 shrink-0 md:block">
          <div className="sticky top-0 h-screen">
            <Sidebar view={view} onNavigate={navigate} />
          </div>
        </aside>

        {menuOpen && (
          <div className="fixed inset-0 z-50 md:hidden">
            <div className="absolute inset-0 bg-black/40" onClick={() => setMenuOpen(false)} />
            <div className="absolute inset-y-0 left-0 w-72 max-w-[85%]">
              <Sidebar view={view} onNavigate={navigate} onClose={() => setMenuOpen(false)} />
            </div>
          </div>
        )}

        <main className="min-w-0 flex-1 px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
          <div className="mx-auto flex max-w-[1400px] flex-col gap-5">
            <Header
              monthLabel={monthLabel}
              user={user}
              onPrevMonth={goToPrevMonth}
              onNextMonth={goToNextMonth}
              onOpenMenu={() => setMenuOpen(true)}
              onLogout={handleLogout}
            />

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
                {view === 'dashboard' && (
                  <>
                    <StatsRow stats={stats} todayGoal={todayGoal} />

                    <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
                      <div className="xl:col-span-2">
                        <DailyPlanner
                          year={year}
                          month={month}
                          monthLabel={monthLabel}
                          days={days}
                          onPrevMonth={goToPrevMonth}
                          onNextMonth={goToNextMonth}
                          onDayClick={handleDayClick}
                        />
                      </div>
                      <div className="flex flex-col gap-5">
                        <Leaderboard rows={leaderboard} />
                        <YourStreaks stats={stats} />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                      <div className="lg:col-span-7">
                        <StudyHoursTrend version={version} />
                      </div>
                      <div className="lg:col-span-5">
                        <SubjectProgress slices={subjectSlices} />
                      </div>
                      <div className="lg:col-span-5">
                        <DailyGoalProgress
                          count={todayGoal.count}
                          total={todayGoal.total}
                          perPerson={todayGoal.perPerson}
                        />
                      </div>
                      <div className="lg:col-span-7">
                        <DreamBigCard />
                      </div>
                    </div>
                  </>
                )}

                {view === 'planner' && (
                  <DailyPlanner
                    year={year}
                    month={month}
                    monthLabel={monthLabel}
                    days={days}
                    onPrevMonth={goToPrevMonth}
                    onNextMonth={goToNextMonth}
                    onDayClick={handleDayClick}
                  />
                )}

                {view === 'leaderboard' && (
                  <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                    <Leaderboard rows={leaderboard} />
                    <YourStreaks stats={stats} />
                  </div>
                )}

                {view === 'analytics' && (
                  <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                    <div className="lg:col-span-7">
                      <StudyHoursTrend version={version} />
                    </div>
                    <div className="lg:col-span-5">
                      <SubjectProgress slices={subjectSlices} />
                    </div>
                  </div>
                )}

                {view === 'goals' && (
                  <div className="flex flex-col gap-5">
                    <StatsRow stats={stats} todayGoal={todayGoal} />
                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                      <DailyGoalProgress
                        count={todayGoal.count}
                        total={todayGoal.total}
                        perPerson={todayGoal.perPerson}
                      />
                      <DreamBigCard />
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </main>
      </div>

      {editingDay && (
        <DayEditModal
          day={editingDay}
          currentUsername={user.username}
          onClose={() => setEditingDay(null)}
          onChange={() => setVersion((v) => v + 1)}
        />
      )}
    </div>
  );
}

export default App;
