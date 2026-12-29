interface AppIconProps {
  size?: number;
  className?: string;
}

export function AppIcon({ size = 26, className = '' }: AppIconProps) {
  return (
    <img
      src="/icons/icon-192.png"
      width={size}
      height={size}
      alt=""
      className={`rounded-[28%] ${className}`}
      style={{ width: size, height: size }}
    />
  );
}
