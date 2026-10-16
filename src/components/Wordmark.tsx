const SPROUT = (
  <svg
    aria-hidden="true"
    className="pointer-events-none absolute left-1/2 top-[-0.38em] h-[0.7em] w-[0.7em] -translate-x-1/2 overflow-visible"
    viewBox="0 0 24 24"
  >
    <path d="M12 14C12 8.5 8 6.5 3 6.5c0 5.5 3.5 8 9 7.5z" fill="#3D9A67" />
    <path d="M12 12C12 6.5 15.5 3.5 21 3.5c0 5.5-3.5 9-9 8.5z" fill="#3D9A67" />
    <rect x="10.6" y="11" width="2.8" height="11" rx="1.4" fill="#3D9A67" />
  </svg>
);

/**
 * The FindMyTrial wordmark as live text. Renders a dotless "i" in "Trial"
 * with a sprout SVG positioned where the dot used to be.
 * Wrap it in a link or element carrying aria-label="FindMyTrial";
 * the visible letters here are hidden from screen readers.
 */
export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span aria-hidden="true" className={className}>
      FindMyTr
      <span className="relative inline-block">
        ı
        {SPROUT}
      </span>
      al
    </span>
  );
}
