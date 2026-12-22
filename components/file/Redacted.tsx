"use client";

interface Props {
  children: string;
  open: boolean;
  onOpen: () => void;
  /** Says what is hidden without giving it away. */
  label: string;
}

/** Text under a black marker line. Tap or press Enter to uncover it. */
export default function Redacted({ children, open, onOpen, label }: Props) {
  if (open) {
    return <span className="redacted is-open">{children}</span>;
  }
  return (
    <button type="button" className="redacted" onClick={onOpen} aria-label={`Uncover ${label}`}>
      <span aria-hidden="true">{children}</span>
    </button>
  );
}
