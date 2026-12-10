/** PRAXIA mark: a sun over a tilted panel grid, in Lapis. */
export function PraxiaIcon({ size = 30, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden
      className={className}
    >
      <rect width="32" height="32" rx="9" fill="var(--color-brand)" />
      <circle cx="22" cy="9.5" r="3.5" fill="var(--color-accent)" />
      <path d="M6 24.5 9.5 14h13L26 24.5H6Z" fill="var(--color-surface)" />
      <path
        d="M11.2 14 9.3 24.5M16 14v10.5M20.8 14l1.9 10.5M7.8 19.2h16.4"
        stroke="var(--color-brand)"
        strokeWidth="1.4"
      />
    </svg>
  );
}
