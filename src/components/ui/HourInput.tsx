import { useState } from 'react';

interface HourInputProps {
  value: number | null;
  onCommit: (hours: number | null) => void;
  disabled?: boolean;
}

/** A direct decimal-hours box (2.5, 3, etc.) — no preset buttons. Commits on blur/Enter. */
export function HourInput({ value, onCommit, disabled }: HourInputProps) {
  const [draft, setDraft] = useState(value === null ? '' : String(value));

  function commit() {
    const normalized = draft.trim().replace(',', '.');
    if (normalized === '') {
      onCommit(null);
      return;
    }
    const num = Number(normalized);
    if (Number.isNaN(num) || num < 0 || num > 24) {
      setDraft(value === null ? '' : String(value));
      return;
    }
    onCommit(num);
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
        onBlur={commit}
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
