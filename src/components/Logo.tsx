/**
 * "min" wordmark: monoline geometric letters on one even stem rhythm, with the
 * dot of the i as the camera's red REC light. Letters use currentColor so the
 * mark follows the link's colour; the dot stays red.
 */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 96 48" fill="none" aria-hidden focusable="false" className={className}>
      <path
        d="M3 46V23a9 9 0 0 1 18 0v23M21 23a9 9 0 0 1 18 0v23M57 46V14M75 46V23a9 9 0 0 1 18 0v23"
        stroke="currentColor"
        strokeWidth="6"
      />
      {/* blinks like a recording light while the logo is hovered */}
      <circle cx="57" cy="5" r="4" fill="var(--color-rec)" className="group-hover:animate-blink" />
    </svg>
  );
}
