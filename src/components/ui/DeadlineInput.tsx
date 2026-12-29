interface DeadlineInputProps {
  type: 'date' | 'time';
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  placeholder: string;
  icon: string;
  width: number;
}

/**
 * A native date/time input with its own visible hint when empty. A bare empty
 * `<input type="date">`/`<input type="time">` shows nothing (or an unlabeled placeholder
 * segment) on most phones until it's tapped, which reads as broken — this overlays a real
 * hint instead, sized and positioned to sit exactly over the input so a tap anywhere still
 * reaches it and opens the native picker (the overlay has pointer-events: none).
 */
export function DeadlineInput({ type, value, onChange, disabled, placeholder, icon, width }: DeadlineInputProps) {
  return (
    <div className="relative" style={{ width }}>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        style={{ fontSize: 16 }}
        className="w-full rounded-xl border border-navy/15 bg-white px-3 py-2 text-sm text-navy outline-none focus:border-navy/40 disabled:opacity-50"
      />
      {!value && (
        <span className="pointer-events-none absolute inset-0 flex items-center gap-1 rounded-xl bg-white px-3 text-sm text-navy/40">
          <span aria-hidden="true">{icon}</span>
          <span className="truncate">{placeholder}</span>
        </span>
      )}
    </div>
  );
}
