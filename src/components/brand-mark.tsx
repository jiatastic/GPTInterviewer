export function BrandMark({ size = 24 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="32" height="10" rx="2" fill="currentColor" />
      <path
        d="M0 14C0 12.8954 0.895431 12 2 12H20C25.5228 12 30 16.4772 30 22C30 27.5228 25.5228 32 20 32H2C0.895431 32 0 31.1046 0 30V14Z"
        fill="currentColor"
      />
      <circle cx="20" cy="22" r="4.2" fill="#1d4ed8" />
    </svg>
  );
}
