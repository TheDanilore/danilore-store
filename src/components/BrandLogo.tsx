interface BrandLogoProps {
  size?: number;
  className?: string;
}

/**
 * Geometric D-Spark emblem for Danilore Store:
 * cobalt rounded squircle, subtle store-bag handle + crisp 'D' monogram,
 * and a 4-point solar spark connecting jewelry, night-glow gifts, and tech.
 */
export function BrandLogo({ size = 34, className = "" }: BrandLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`.trim()}
    >
      <rect width="36" height="36" rx="11" fill="var(--color-cta-primary)" />
      <path
        d="M14 10.5C14 8.84 15.34 7.5 17 7.5H19C20.66 7.5 22 8.84 22 10.5"
        stroke="var(--color-cta-primary-ink)"
        strokeWidth="2.1"
        strokeLinecap="round"
        opacity="0.88"
      />
      <path
        d="M11 11.5H17.8C22.4 11.5 25.5 14.4 25.5 19C25.5 23.6 22.4 26.5 17.8 26.5H11V11.5Z"
        stroke="var(--color-cta-primary-ink)"
        strokeWidth="2.75"
        strokeLinejoin="round"
      />
      <path
        d="M17.5 15.2L18.45 17.85L21.1 18.8L18.45 19.75L17.5 22.4L16.55 19.75L13.9 18.8L16.55 17.85L17.5 15.2Z"
        fill="var(--text-accent-on-dark)"
      />
    </svg>
  );
}
