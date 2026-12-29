interface SleepingCatProps {
  width?: number;
  className?: string;
}

export function SleepingCat({ width = 130, className = '' }: SleepingCatProps) {
  return (
    <svg
      width={width}
      height={width * 0.72}
      viewBox="0 0 130 94"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* book stack */}
      <rect x="18" y="72" width="76" height="12" rx="3" fill="#3b82f6" />
      <rect x="26" y="61" width="62" height="12" rx="3" fill="#ec4899" />
      <rect x="34" y="50" width="48" height="12" rx="3" fill="#22c55e" />

      {/* curled tail */}
      <path
        d="M90 52c10-2 16 4 14 12-2 7-10 9-15 5"
        stroke="#f4a85a"
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
      />

      {/* body */}
      <ellipse cx="58" cy="42" rx="34" ry="19" fill="#f9b872" />
      <ellipse cx="58" cy="42" rx="34" ry="19" fill="#fff" fillOpacity="0.08" />

      {/* ears */}
      <path d="M33 29 L28 15 L43 24 Z" fill="#f9b872" />
      <path d="M58 23 L58 8 L71 20 Z" fill="#f9b872" />
      <path d="M35 25 L32 17 L40 22 Z" fill="#f4915a" />
      <path d="M60 20 L60 11 L68 18 Z" fill="#f4915a" />

      {/* face stripe */}
      <path d="M40 34c4-3 9-3 13 0" stroke="#f4915a" strokeWidth="2.5" strokeLinecap="round" fill="none" />

      {/* closed eyes */}
      <path d="M44 38c2 2 5 2 7 0" stroke="#7a3f1d" strokeWidth="2" strokeLinecap="round" fill="none" />
      <path d="M58 38c2 2 5 2 7 0" stroke="#7a3f1d" strokeWidth="2" strokeLinecap="round" fill="none" />

      {/* nose */}
      <path d="M51 42c1 1.4 3 1.4 4 0" stroke="#7a3f1d" strokeWidth="1.6" strokeLinecap="round" fill="none" />

      {/* paws tucked */}
      <ellipse cx="34" cy="54" rx="8" ry="6" fill="#f9b872" />
      <ellipse cx="78" cy="54" rx="8" ry="6" fill="#f9b872" />

      {/* zzz */}
      <text x="92" y="22" fontFamily="Caveat, cursive" fontSize="16" fill="#c4b5fd">
        z
      </text>
      <text x="100" y="14" fontFamily="Caveat, cursive" fontSize="12" fill="#c4b5fd">
        z
      </text>
      <text x="106" y="8" fontFamily="Caveat, cursive" fontSize="9" fill="#c4b5fd">
        z
      </text>
    </svg>
  );
}
