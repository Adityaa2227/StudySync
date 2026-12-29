import { useEffect, useRef, useState } from 'react';

interface HourInputProps {
  value: number | null;
  onCommit: (hours: number | null) => void;
  disabled?: boolean;
  /** Bump this to force the box back to empty right away, discarding any unsaved edit
   * without committing it or letting a later stray blur resave it — used when something
   * else (like Clear log) is about to overwrite this field on the server. */
  clearSignal?: number;
}

/** A direct decimal-hours box (2.5, 3, etc.) — no preset buttons. Commits on blur/Enter. */
export function HourInput({ value, onCommit, disabled, clearSignal }: HourInputProps) {
  const [draft, setDraft] = useState(value === null ? '' : String(value));
  const focused = useRef(false);
  const suppressNextCommit = useRef(false);

  // Stay in step with the saved value while the box isn't being edited, so a change
  // made elsewhere (e.g. the day-edit modal) doesn't get overwritten by a stale blur later.
  useEffect(() => {
    if (!focused.current) setDraft(value === null ? '' : String(value));
  }, [value]);

  useEffect(() => {
    if (clearSignal === undefined) return;
    if (focused.current) suppressNextCommit.current = true;
    setDraft('');
    // Only react to the signal changing, not to every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clearSignal]);

  function commit() {
    if (suppressNextCommit.current) {
      suppressNextCommit.current = false;
      return;
    }
    const normalized = draft.trim().replace(',', '.');
    if (normalized === '') {
      if (value !== null) onCommit(null);
      return;
    }
    const num = Number(normalized);
    if (Number.isNaN(num) || num < 0 || num > 24) {
      setDraft(value === null ? '' : String(value));
      return;
    }
    // Only save when the value actually changed — an unchanged blur (e.g. because the
    // user tapped straight to the fire/clown buttons) shouldn't kick off a save that
    // races with, and can disable, that very tap.
    if (num !== value) onCommit(num);
  }

  return (
    <label className="flex items-center gap-1.5 text-sm text-navy/60">
      <input
        type="text"
        inputMode="decimal"
        value={draft}
        disabled={disabled}
        placeholder="0"
        onChange={(e) => setDraft(e.target.value)}
        onFocus={() => {
          focused.current = true;
        }}
        onBlur={() => {
          focused.current = false;
          commit();
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            (e.target as HTMLInputElement).blur();
          }
        }}
        className="w-14 rounded-lg border border-navy/15 bg-white px-2 py-1.5 text-center text-sm text-navy outline-none focus:border-navy/40 disabled:opacity-50"
        style={{ fontSize: 16 }}
      />
      <span>hrs</span>
    </label>
  );
}
