export default function LogoMark({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 96 86" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="lm-teal" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#0D9488" />
          <stop offset="50%" stopColor="#14B8A6" />
          <stop offset="100%" stopColor="#38BDF8" />
        </linearGradient>
      </defs>
      <path
        d="M12 72 C24 58, 38 56, 48 64 C60 73, 76 74, 82 59 C87 47, 74 37, 56 38 C72 35, 79 23, 71 15 C61 6, 42 15, 36 33 L24 68"
        stroke="url(#lm-teal)" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round"
      />
      <path
        d="M36 33 C30 48, 22 61, 14 71"
        stroke="url(#lm-teal)" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round"
      />
    </svg>
  )
}
