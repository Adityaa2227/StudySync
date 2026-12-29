import { useState } from 'react';
import { ApiError } from '../data/apiClient';
import { createTask, deleteTask, remindTask, updateTask } from '../data/api';
import { getEffectiveISODate, getISTNow, parseISODate, resolveTaskDeadline } from '../data/dateUtils';
import { PEOPLE, PEOPLE_BY_ID } from '../data/people';
import type { PersonId, Task } from '../data/types';
import { Avatar } from './ui/Avatar';
import { Card } from './ui/Card';

interface TasksPageProps {
  tasks: Task[];
  currentUsername: PersonId;
  onChange: () => void;
}

const MAX_TITLE = 120;

/** Real due moment, for sorting and the overdue check — always the backend's rule
 * (date-only deadlines end at 5am the next morning; see resolveTaskDeadline). */
function sortKey(task: Task): string {
  if (!task.dueDate) return '9999-99-99T99:99';
  const real = resolveTaskDeadline(task.dueDate, task.dueTime);
  return `${real.date}T${real.time}`;
}

function formatTime(time: string): string {
  return new Date(`2000-01-01T${time}:00`).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

function formatDeadline(
  task: Task,
  now: { date: string; time: string },
  effectiveToday: string,
): { text: string; overdue: boolean } | null {
  if (!task.dueDate) return null;
  const real = resolveTaskDeadline(task.dueDate, task.dueTime);
  const overdue = `${real.date}T${real.time}` < `${now.date}T${now.time}`;
  // When a time was picked, show the true resolved moment (and flag a night-before
  // rollover). When time was left blank, show the date as picked — the 5am-next-morning
  // technicality is an internal deadline detail, not something to surface for that case.
  const displayDate = task.dueTime ? real.date : task.dueDate;
  const rolled = task.dueTime ? real.date !== task.dueDate : false;
  const dateLabel =
    displayDate === effectiveToday ? 'today' : parseISODate(displayDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  const timeLabel = task.dueTime ? formatTime(task.dueTime) : null;
  const rolledNote = rolled ? ' (entered as the night before)' : '';
  const text = overdue
    ? `Overdue — was due ${dateLabel}${timeLabel ? ` ${timeLabel}` : ''}${rolledNote}`
    : `Due ${dateLabel}${timeLabel ? ` ${timeLabel}` : ''}${rolledNote}`;
  return { text, overdue };
}

/** Shown beside the time box while picking a deadline — a time before 5am rolls to the
 * next calendar date on the backend, so this spells out what will actually be saved. */
function earlyMorningHint(dueDate: string, dueTime: string): string | null {
  if (dueTime >= '05:00') return null;
  const real = resolveTaskDeadline(dueDate, dueTime);
  const dateLabel = parseISODate(real.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  return `Counts as ${formatTime(dueTime)} on ${dateLabel} (early morning, not the night of the date picked)`;
}

export function TasksPage({ tasks, currentUsername, onChange }: TasksPageProps) {
  const now = getISTNow();
  const effectiveToday = getEffectiveISODate();
  const own = tasks.filter((t) => t.member === currentUsername);
  const ownPending = own.filter((t) => !t.done).sort((a, b) => sortKey(a).localeCompare(sortKey(b)));
  const ownDone = own
    .filter((t) => t.done)
    .sort((a, b) => (b.doneAt ?? '').localeCompare(a.doneAt ?? ''));

  const [showDone, setShowDone] = useState(false);

  return (
    <div className="flex flex-col gap-5">
      <Card className="p-5 sm:p-6">
        <h2 className="font-heading text-lg font-bold text-navy">Your tasks</h2>
        <AddTaskForm onAdded={onChange} />

        <div className="mt-4 flex flex-col gap-2">
          {ownPending.length === 0 && <p className="py-4 text-center text-sm text-navy/40">No pending tasks. Nice.</p>}
          {ownPending.map((task) => (
            <OwnTaskRow key={task.id} task={task} deadline={formatDeadline(task, now, effectiveToday)} onChange={onChange} />
          ))}
        </div>

        {ownDone.length > 0 && (
          <div className="mt-3 border-t border-navy/10 pt-3">
            <button
              onClick={() => setShowDone((v) => !v)}
              className="text-xs font-semibold uppercase tracking-wide text-navy/40 hover:text-navy/60"
            >
              {showDone ? 'Hide' : 'Show'} done ({ownDone.length})
            </button>
            {showDone && (
              <div className="mt-2 flex flex-col gap-2">
                {ownDone.map((task) => (
                  <OwnTaskRow key={task.id} task={task} deadline={null} onChange={onChange} />
                ))}
              </div>
            )}
          </div>
        )}
      </Card>

      {PEOPLE.filter((p) => p.id !== currentUsername).map((person) => {
        const pending = tasks.filter((t) => t.member === person.id && !t.done).sort((a, b) => sortKey(a).localeCompare(sortKey(b)));
        if (pending.length === 0) return null;
        return (
          <Card key={person.id} className="p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <Avatar person={person} size={24} />
              <h3 className="font-heading text-base font-bold text-navy">{person.name}'s tasks</h3>
            </div>
            <div className="mt-3 flex flex-col gap-2">
              {pending.map((task) => (
                <FriendTaskRow key={task.id} task={task} deadline={formatDeadline(task, now, effectiveToday)} />
              ))}
            </div>
          </Card>
        );
      })}
    </div>
  );
}

function AddTaskForm({ onAdded }: { onAdded: () => void }) {
  const [title, setTitle] = useState('');
  const [showDeadline, setShowDeadline] = useState(false);
  const [dueDate, setDueDate] = useState('');
  const [dueTime, setDueTime] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    const text = title.trim();
    if (!text || saving) return;
    setSaving(true);
    setError(null);
    try {
      await createTask({ title: text, dueDate: dueDate || null, dueTime: dueTime || null });
      setTitle('');
      setDueDate('');
      setDueTime('');
      setShowDeadline(false);
      onAdded();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not add the task.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mt-3">
      <div className="flex flex-wrap items-center gap-2">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') submit();
          }}
          disabled={saving}
          maxLength={MAX_TITLE}
          placeholder="Add a task..."
          style={{ fontSize: 16 }}
          className="min-w-0 flex-1 rounded-xl border border-navy/15 bg-white px-3 py-2 text-sm text-navy outline-none focus:border-navy/40 disabled:opacity-50"
        />
        <button
          onClick={submit}
          disabled={saving || !title.trim()}
          className="min-h-[40px] shrink-0 rounded-xl bg-navy px-3 py-2 text-sm font-semibold text-white disabled:opacity-50"
        >
          Add
        </button>
      </div>

      {!showDeadline ? (
        <button onClick={() => setShowDeadline(true)} className="mt-1.5 text-xs font-semibold text-navy/50 hover:text-navy/70">
          + Add deadline
        </button>
      ) : (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            disabled={saving}
            style={{ fontSize: 16 }}
            className="rounded-xl border border-navy/15 bg-white px-3 py-2 text-sm text-navy outline-none focus:border-navy/40 disabled:opacity-50"
          />
          <input
            type="time"
            value={dueTime}
            onChange={(e) => setDueTime(e.target.value)}
            disabled={saving}
            style={{ fontSize: 16 }}
            className="rounded-xl border border-navy/15 bg-white px-3 py-2 text-sm text-navy outline-none focus:border-navy/40 disabled:opacity-50"
          />
          <button
            onClick={() => {
              setShowDeadline(false);
              setDueDate('');
              setDueTime('');
            }}
            className="text-xs font-semibold text-navy/40 hover:text-navy/60"
          >
            Remove deadline
          </button>
        </div>
      )}

      {dueDate && dueTime && earlyMorningHint(dueDate, dueTime) && (
        <p className="mt-1.5 text-xs text-navy/40">{earlyMorningHint(dueDate, dueTime)}</p>
      )}

      {error && <p className="mt-1.5 text-xs text-priyanka">{error}</p>}
      <p className="mt-2 text-xs text-navy/40">Friends can see this task — and remind you about it.</p>
    </div>
  );
}

function OwnTaskRow({
  task,
  deadline,
  onChange,
}: {
  task: Task;
  deadline: { text: string; overdue: boolean } | null;
  onChange: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [dueDate, setDueDate] = useState(task.dueDate ?? '');
  const [dueTime, setDueTime] = useState(task.dueTime ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function toggleDone() {
    setBusy(true);
    setError(null);
    try {
      await updateTask(task.id, { done: !task.done });
      onChange();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not update the task.');
    } finally {
      setBusy(false);
    }
  }

  async function saveEdit() {
    const text = title.trim();
    if (!text) return;
    setBusy(true);
    setError(null);
    try {
      await updateTask(task.id, { title: text, dueDate: dueDate || null, dueTime: dueTime || null });
      setEditing(false);
      onChange();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not save the task.');
    } finally {
      setBusy(false);
    }
  }

  async function confirmDelete() {
    setBusy(true);
    setError(null);
    try {
      await deleteTask(task.id);
      onChange();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not delete the task.');
      setBusy(false);
      setConfirmingDelete(false);
    }
  }

  if (editing) {
    return (
      <div className="rounded-xl border border-navy/10 bg-white/60 p-3">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={MAX_TITLE}
          disabled={busy}
          style={{ fontSize: 16 }}
          className="w-full rounded-xl border border-navy/15 bg-white px-3 py-2 text-sm text-navy outline-none focus:border-navy/40 disabled:opacity-50"
        />
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            disabled={busy}
            style={{ fontSize: 16 }}
            className="rounded-xl border border-navy/15 bg-white px-3 py-2 text-sm text-navy outline-none focus:border-navy/40 disabled:opacity-50"
          />
          <input
            type="time"
            value={dueTime}
            onChange={(e) => setDueTime(e.target.value)}
            disabled={busy}
            style={{ fontSize: 16 }}
            className="rounded-xl border border-navy/15 bg-white px-3 py-2 text-sm text-navy outline-none focus:border-navy/40 disabled:opacity-50"
          />
        </div>
        {dueDate && dueTime && earlyMorningHint(dueDate, dueTime) && (
          <p className="mt-1.5 text-xs text-navy/40">{earlyMorningHint(dueDate, dueTime)}</p>
        )}
        {error && <p className="mt-1.5 text-xs text-priyanka">{error}</p>}
        <div className="mt-2 flex gap-2">
          <button onClick={saveEdit} disabled={busy || !title.trim()} className="rounded-full bg-navy px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50">
            Save
          </button>
          <button
            onClick={() => {
              setEditing(false);
              setTitle(task.title);
              setDueDate(task.dueDate ?? '');
              setDueTime(task.dueTime ?? '');
            }}
            disabled={busy}
            className="rounded-full border border-navy/15 px-3 py-1.5 text-xs font-semibold text-navy/70"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-navy/10 bg-white/60 p-3">
      <div className="flex items-start gap-2.5">
        <button
          onClick={toggleDone}
          disabled={busy}
          aria-label={task.done ? 'Mark not done' : 'Mark done'}
          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-xs disabled:opacity-50 ${
            task.done ? 'border-navy/20 bg-navy/10 text-navy/60' : 'border-navy/30 text-transparent'
          }`}
        >
          ✓
        </button>
        <div className="min-w-0 flex-1">
          <p className={`break-words text-sm ${task.done ? 'text-navy/40 line-through' : 'text-navy'}`}>{task.title}</p>
          {deadline && <p className={`mt-0.5 text-xs ${deadline.overdue ? 'font-semibold text-priyanka' : 'text-navy/40'}`}>{deadline.text}</p>}
        </div>
        <div className="relative shrink-0">
          <button onClick={() => setMenuOpen((v) => !v)} className="rounded-full px-2 py-1 text-navy/40 hover:bg-navy/5 hover:text-navy/70">
            ⋯
          </button>
          {menuOpen && !confirmingDelete && (
            <div className="absolute right-0 top-full z-10 mt-1 w-32 overflow-hidden rounded-xl border border-navy/10 bg-white shadow-lg">
              <button
                onClick={() => {
                  setEditing(true);
                  setMenuOpen(false);
                }}
                className="block w-full px-3 py-2 text-left text-xs font-medium text-navy hover:bg-navy/5"
              >
                Edit
              </button>
              <button
                onClick={() => setConfirmingDelete(true)}
                className="block w-full px-3 py-2 text-left text-xs font-medium text-priyanka hover:bg-priyanka/5"
              >
                Delete
              </button>
            </div>
          )}
          {menuOpen && confirmingDelete && (
            <div className="absolute right-0 top-full z-10 mt-1 w-40 rounded-xl border border-navy/10 bg-white p-2.5 shadow-lg">
              <p className="text-xs text-navy/70">Delete this task?</p>
              <div className="mt-1.5 flex gap-1.5">
                <button
                  onClick={confirmDelete}
                  disabled={busy}
                  className="rounded-full bg-priyanka px-2.5 py-1 text-xs font-semibold text-white disabled:opacity-50"
                >
                  Delete
                </button>
                <button
                  onClick={() => {
                    setConfirmingDelete(false);
                    setMenuOpen(false);
                  }}
                  className="rounded-full border border-navy/15 px-2.5 py-1 text-xs font-semibold text-navy/70"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
      {error && <p className="mt-1.5 text-xs text-priyanka">{error}</p>}
    </div>
  );
}

function FriendTaskRow({ task, deadline }: { task: Task; deadline: { text: string; overdue: boolean } | null }) {
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [hidden, setHidden] = useState(false);

  if (hidden) return null;

  async function handleRemind() {
    setSending(true);
    setMessage(null);
    try {
      const res = await remindTask(task.id);
      setMessage(res.sent ? 'Reminder sent' : `${PEOPLE_BY_ID[task.member].name} hasn't turned on notifications yet.`);
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        setHidden(true);
        return;
      }
      if (err instanceof ApiError && (err.status === 429 || err.status === 409)) {
        setMessage(err.message || 'Could not send the reminder right now.');
      } else {
        setMessage('Could not send the reminder.');
      }
    } finally {
      setSending(false);
      setTimeout(() => setMessage(null), 3500);
    }
  }

  return (
    <div className="flex items-start gap-2.5 rounded-xl border border-navy/5 bg-white/40 p-3">
      <div className="min-w-0 flex-1">
        <p className="break-words text-sm text-navy">{task.title}</p>
        {deadline && <p className={`mt-0.5 text-xs ${deadline.overdue ? 'font-semibold text-priyanka' : 'text-navy/40'}`}>{deadline.text}</p>}
      </div>
      <div className="relative shrink-0">
        <button
          onClick={handleRemind}
          disabled={sending}
          className="min-h-[32px] rounded-full border border-navy/15 bg-white/70 px-2.5 py-1 text-xs font-semibold text-navy/70 transition hover:bg-white disabled:opacity-50"
        >
          👋 Remind
        </button>
        {message && (
          <span className="absolute right-0 top-full z-20 mt-1 w-max max-w-[160px] rounded-lg bg-navy px-2 py-1 text-center text-[11px] text-white shadow-lg">
            {message}
          </span>
        )}
      </div>
    </div>
  );
}
