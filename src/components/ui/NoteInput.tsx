import { useEffect, useRef, useState } from 'react';
import { refineNote } from '../../data/api';
import { ApiError } from '../../data/apiClient';

interface NoteInputProps {
  value: string | null;
  disabled?: boolean;
  /** Bump this to force the box back to empty and collapsed right away — used when
   * something else (Clear log) is about to overwrite this field on the server. */
  clearSignal?: number;
  onCommit: (note: string | null) => void;
}

const MAX_LENGTH = 1000;

/**
 * An optional, collapsed-by-default "what did I do today" box, with a "Refine with AI"
 * button that tidies the text without losing what was actually written: the AI's version
 * replaces the draft, but the original stays one tap away via "Use what I wrote" until the
 * box is touched again.
 */
export function NoteInput({ value, disabled, clearSignal, onCommit }: NoteInputProps) {
  const [open, setOpen] = useState(value !== null);
  const [draft, setDraft] = useState(value ?? '');
  const [beforeRefine, setBeforeRefine] = useState<string | null>(null);
  const [refining, setRefining] = useState(false);
  const [refineError, setRefineError] = useState<string | null>(null);
  const [refineHidden, setRefineHidden] = useState(false);
  const focused = useRef(false);
  // Tracks the signal's own value, not just "have I run once": see HourInput, which hit
  // the same bug with a boolean "skip the first run" flag under React StrictMode.
  const prevClearSignal = useRef(clearSignal);

  useEffect(() => {
    if (!focused.current) setDraft(value ?? '');
  }, [value]);

  useEffect(() => {
    if (clearSignal === undefined || clearSignal === prevClearSignal.current) return;
    prevClearSignal.current = clearSignal;
    setDraft('');
    setOpen(false);
    setBeforeRefine(null);
    setRefineError(null);
  }, [clearSignal]);

  function commit() {
    const trimmed = draft.trim();
    const normalized = trimmed === '' ? null : trimmed;
    if (normalized !== value) onCommit(normalized);
  }

  async function refine() {
    const text = draft.trim();
    if (!text || refining) return;
    setRefining(true);
    setRefineError(null);
    try {
      const refined = await refineNote(text);
      setBeforeRefine(draft);
      setDraft(refined);
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) setRefineHidden(true);
      else setRefineError(err instanceof ApiError ? err.message : "AI couldn't refine it. Try again.");
    } finally {
      setRefining(false);
    }
  }

  function useOriginal() {
    if (beforeRefine === null) return;
    setDraft(beforeRefine);
    setBeforeRefine(null);
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        disabled={disabled}
        className="mt-2 text-xs font-semibold text-navy/50 hover:text-navy/70 disabled:opacity-50"
      >
        + Aaj kya kya kiya?
      </button>
    );
  }

  return (
    <div className="mt-2">
      <textarea
        value={draft}
        onChange={(e) => {
          setDraft(e.target.value);
          setRefineError(null);
        }}
        onFocus={() => {
          focused.current = true;
        }}
        onBlur={() => {
          focused.current = false;
          commit();
        }}
        disabled={disabled}
        maxLength={MAX_LENGTH}
        rows={2}
        placeholder="Aaj kya kya kiya? (optional)"
        style={{ fontSize: 16 }}
        className="w-full resize-none rounded-xl border border-navy/15 bg-white px-3 py-2 text-sm text-navy outline-none focus:border-navy/40 disabled:opacity-50"
      />
      <div className="mt-1 flex items-center gap-3 text-xs">
        {draft.trim() && !refineHidden && (
          <button
            // Without this, the mousedown blurs the textarea first, which autosaves (the
            // note box commits on blur) and disables this very button before its click
            // ever fires — the same trap called out for the 🔥/🤡 buttons next to HourInput.
            onMouseDown={(e) => e.preventDefault()}
            onClick={refine}
            disabled={disabled || refining}
            className="font-semibold text-navy/50 hover:text-navy/70 disabled:opacity-50"
          >
            {refining ? 'Refining…' : '✨ Refine with AI'}
          </button>
        )}
        {beforeRefine !== null && (
          <button
            onMouseDown={(e) => e.preventDefault()}
            onClick={useOriginal}
            disabled={disabled}
            className="text-navy/40 hover:text-navy/60 disabled:opacity-50"
          >
            Use what I wrote
          </button>
        )}
      </div>
      {refineError && <p className="mt-1 text-xs text-priyanka">{refineError}</p>}
    </div>
  );
}
