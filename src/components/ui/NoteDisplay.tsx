interface NoteDisplayProps {
  note: string;
}

/** A friend's day note, read-only, as plain text with its line breaks kept. */
export function NoteDisplay({ note }: NoteDisplayProps) {
  return <p className="mt-2.5 whitespace-pre-wrap text-sm text-navy/60">{note}</p>;
}
