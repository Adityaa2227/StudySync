interface BookLogoProps {
  size?: number;
  className?: string;
}

export function BookLogo({ size = 26, className = '' }: BookLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M16 9.5c-2.2-1.8-5.3-2.5-9-2.5-.8 0-1.5.7-1.5 1.5v13.5c0 .8.7 1.4 1.5 1.3 3.4-.3 6.4.4 9 2.2"
        stroke="#ec4899"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16 9.5c2.2-1.8 5.3-2.5 9-2.5.8 0 1.5.7 1.5 1.5v13.5c0 .8-.7 1.4-1.5 1.3-3.4-.3-6.4.4-9 2.2"
        stroke="#3b82f6"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M16 9.5v16" stroke="#fde68a" strokeWidth="1.6" strokeLinecap="round" />
      <path
        d="M8 12.2c1.8.1 3.3.5 4.6 1.2M8 15.6c1.8.1 3.3.5 4.6 1.2M8 19c1.8.1 3.3.5 4.6 1.2"
        stroke="#ec4899"
        strokeOpacity="0.6"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
      <path
        d="M24 12.2c-1.8.1-3.3.5-4.6 1.2M24 15.6c-1.8.1-3.3.5-4.6 1.2M24 19c-1.8.1-3.3.5-4.6 1.2"
        stroke="#3b82f6"
        strokeOpacity="0.6"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
    </svg>
  );
}
