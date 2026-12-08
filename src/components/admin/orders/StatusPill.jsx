import { statusInfo } from '../../../utils/order';

/**
 * The coloured status chip.
 *
 * The colour is a shortcut, never the message — the word is always there,
 * so it still reads for anyone who can't tell the shades apart.
 */
export default function StatusPill({ status, className = '' }) {
  const info = statusInfo(status);

  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-[11px] font-extrabold ${info.pill} ${className}`}
    >
      {info.label}
    </span>
  );
}
