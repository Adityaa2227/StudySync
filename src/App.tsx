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
import type { DayEntry } from './data/types';
import type { View } from './views';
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

function App() {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [menuOpen, setMenuOpen] = useState(false);
  const [view, setView] = useState<View>('dashboard');
  const [editingDay, setEditingDay] = useState<DayEntry | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => subscribe(() => setVersion((v) => v + 1)), []);

  const monthLabel = getMonthLabel(year, month);
  const days = useMemo(() => getMonthCalendar(year, month), [year, month, version]);
  const stats = useMemo(() => getMonthStats(year, month), [year, month, version]);
  const leaderboard = useMemo(() => getLeaderboard(year, month), [year, month, version]);
  const subjectSlices = useMemo(() => getSubjectProgress(year, month), [year, month, version]);
  const todayGoal = useMemo(() => getTodayGoalStatus(), [version]);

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

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#ece7fb] via-[#e2ecfb] to-[#fbe6f4]">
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
              onPrevMonth={goToPrevMonth}
              onNextMonth={goToNextMonth}
              onOpenMenu={() => setMenuOpen(true)}
            />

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
                    <StudyHoursTrend />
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
                  <StudyHoursTrend />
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
          </div>
        </main>
      </div>

      {editingDay && (
        <DayEditModal
          day={editingDay}
          onClose={() => setEditingDay(null)}
          onChange={() => setVersion((v) => v + 1)}
        />
      )}
    </div>
  );
}

export default App;
