import { useMemo, useState } from 'react';
import {
  getLeaderboard,
  getMonthCalendar,
  getMonthLabel,
  getMonthStats,
  getSubjectProgress,
  getTodayGoalStatus,
} from './data/api';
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

function App() {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [menuOpen, setMenuOpen] = useState(false);

  const monthLabel = getMonthLabel(year, month);
  const days = useMemo(() => getMonthCalendar(year, month), [year, month]);
  const stats = useMemo(() => getMonthStats(year, month), [year, month]);
  const leaderboard = useMemo(() => getLeaderboard(year, month), [year, month]);
  const subjectSlices = useMemo(() => getSubjectProgress(year, month), [year, month]);
  const todayGoal = useMemo(() => getTodayGoalStatus(), []);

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

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#ece7fb] via-[#e2ecfb] to-[#fbe6f4]">
      <div className="flex min-h-screen">
        <aside className="hidden w-64 shrink-0 md:block">
          <div className="sticky top-0 h-screen">
            <Sidebar />
          </div>
        </aside>

        {menuOpen && (
          <div className="fixed inset-0 z-50 md:hidden">
            <div className="absolute inset-0 bg-black/40" onClick={() => setMenuOpen(false)} />
            <div className="absolute inset-y-0 left-0 w-72 max-w-[85%]">
              <Sidebar onClose={() => setMenuOpen(false)} />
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
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
