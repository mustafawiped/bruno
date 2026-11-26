/** Bruno's head as the logo mark. */
export function BrunoMark({ size = 40, className }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} className={className} aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="7.5" fill="#B8743A" />
      <circle cx="36" cy="12" r="7.5" fill="#B8743A" />
      <circle cx="12" cy="12" r="3.8" fill="#E39A72" />
      <circle cx="36" cy="12" r="3.8" fill="#E39A72" />
      <ellipse cx="24" cy="26" rx="18.5" ry="16.5" fill="#B8743A" />
      <ellipse cx="24" cy="32.5" rx="9.5" ry="7" fill="#F3D5AC" />
      <ellipse cx="17" cy="23" rx="2.5" ry="3" fill="#2B1A12" />
      <ellipse cx="31" cy="23" rx="2.5" ry="3" fill="#2B1A12" />
      <ellipse cx="24" cy="29.3" rx="3.3" ry="2.4" fill="#2B1A12" />
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={className} style={{ fontFamily: 'var(--font-display)', fontWeight: 800, letterSpacing: '-0.04em' }}>
      bruno
    </span>
  );
}
