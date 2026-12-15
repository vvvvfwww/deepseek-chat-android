interface IconProps { size?: number; className?: string }

const base = (size = 16) => ({
  width: size,
  height: size,
  viewBox: '0 0 16 16',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
})

export const IconMenu = ({ size, className }: IconProps) => (
  <svg {...base(size)} className={className}>
    <path d="M2 4h12M2 8h12M2 12h12" />
  </svg>
)

export const IconPlus = ({ size, className }: IconProps) => (
  <svg {...base(size)} className={className}>
    <path d="M8 3v10M3 8h10" />
  </svg>
)

export const IconGear = ({ size, className }: IconProps) => (
  <svg {...base(size)} className={className}>
    <circle cx="8" cy="8" r="2.2" />
    <path d="M8 1.8v1.6M8 12.6v1.6M1.8 8h1.6M12.6 8h1.6M3.6 3.6l1.1 1.1M11.3 11.3l1.1 1.1M12.4 3.6l-1.1 1.1M4.7 11.3l-1.1 1.1" />
  </svg>
)

export const IconSend = ({ size, className }: IconProps) => (
  <svg {...base(size)} className={className}>
    <path d="M8 13V3M4 7l4-4 4 4" />
  </svg>
)

export const IconStop = ({ size, className }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="currentColor" className={className}>
    <rect x="4" y="4" width="8" height="8" rx="1.5" />
  </svg>
)

export const IconCopy = ({ size, className }: IconProps) => (
  <svg {...base(size)} className={className}>
    <rect x="5.5" y="5.5" width="8" height="8" rx="1.5" />
    <path d="M10.5 3.5h-7a1 1 0 0 0-1 1v7" />
  </svg>
)

export const IconCheck = ({ size, className }: IconProps) => (
  <svg {...base(size)} className={className}>
    <path d="M3 8.5l3.5 3.5L13 5" />
  </svg>
)

export const IconEdit = ({ size, className }: IconProps) => (
  <svg {...base(size)} className={className}>
    <path d="M11.5 2.5l2 2L6 12l-2.8.8L4 10z" />
  </svg>
)

export const IconTrash = ({ size, className }: IconProps) => (
  <svg {...base(size)} className={className}>
    <path d="M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.6 8.5h5.8l.6-8.5M6.7 7v3.5M9.3 7v3.5" />
  </svg>
)

export const IconRefresh = ({ size, className }: IconProps) => (
  <svg {...base(size)} className={className}>
    <path d="M13 8a5 5 0 1 1-1.5-3.5M13 2.5V5h-2.5" />
  </svg>
)

export const IconClose = ({ size, className }: IconProps) => (
  <svg {...base(size)} className={className}>
    <path d="M4 4l8 8M12 4l-8 8" />
  </svg>
)

export const IconSearch = ({ size, className }: IconProps) => (
  <svg {...base(size)} className={className}>
    <circle cx="7" cy="7" r="4.5" />
    <path d="M10.5 10.5L14 14" />
  </svg>
)

export const IconChevronRight = ({ size, className }: IconProps) => (
  <svg {...base(size)} className={className}>
    <path d="M6 3.5L10.5 8L6 12.5" />
  </svg>
)

export const IconServer = ({ size, className }: IconProps) => (
  <svg {...base(size)} className={className}>
    <rect x="2" y="2.5" width="12" height="4.5" rx="1.2" />
    <rect x="2" y="9" width="12" height="4.5" rx="1.2" />
    <path d="M4.5 4.75h0.01M4.5 11.25h0.01" />
  </svg>
)

export const IconSliders = ({ size, className }: IconProps) => (
  <svg {...base(size)} className={className}>
    <path d="M3 4.5h10M3 8h10M3 11.5h10" />
    <circle cx="6" cy="4.5" r="1.4" fill="var(--bg-base)" />
    <circle cx="10" cy="8" r="1.4" fill="var(--bg-base)" />
    <circle cx="5" cy="11.5" r="1.4" fill="var(--bg-base)" />
  </svg>
)

export const IconPalette = ({ size, className }: IconProps) => (
  <svg {...base(size)} className={className}>
    <circle cx="8" cy="8" r="6" />
    <circle cx="5.8" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
    <circle cx="10.2" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
    <circle cx="8" cy="10.5" r="0.8" fill="currentColor" stroke="none" />
  </svg>
)

export const IconDatabase = ({ size, className }: IconProps) => (
  <svg {...base(size)} className={className}>
    <ellipse cx="8" cy="3.5" rx="5.5" ry="2" />
    <path d="M2.5 3.5v9c0 1.1 2.5 2 5.5 2s5.5-0.9 5.5-2v-9" />
    <path d="M2.5 8c0 1.1 2.5 2 5.5 2s5.5-0.9 5.5-2" />
  </svg>
)

export const IconBolt = ({ size, className }: IconProps) => (
  <svg {...base(size)} className={className}>
    <path d="M8.5 1.5L3.5 9h3.5l-1 5.5 5.5-7.5H8l1.5-5.5z" />
  </svg>
)

export const IconSparkle = ({ size, className }: IconProps) => (
  <svg {...base(size)} className={className}>
    <path d="M8 1.5L9.6 6.4L14.5 8L9.6 9.6L8 14.5L6.4 9.6L1.5 8L6.4 6.4Z" />
  </svg>
)

export const IconSparkFill = ({ size = 24, className }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M12 2.4c.7 5.2 4.4 8.9 9.6 9.6-5.2.7-8.9 4.4-9.6 9.6-.7-5.2-4.4-8.9-9.6-9.6 5.2-.7 8.9-4.4 9.6-9.6z" />
  </svg>
)

export const IconGlobe = ({ size, className }: IconProps) => (
  <svg {...base(size)} className={className}>
    <circle cx="8" cy="8" r="5.5" />
    <path d="M2.5 8h11" />
    <path d="M8 2.5c1.8 1.6 2.7 3.4 2.7 5.5S9.8 11.9 8 13.5c-1.8-1.6-2.7-3.4-2.7-5.5S6.2 4.1 8 2.5z" />
  </svg>
)

export const IconFile = ({ size, className }: IconProps) => (
  <svg {...base(size)} className={className}>
    <path d="M9 1.8H4.2c-.7 0-1.2.5-1.2 1.2v10c0 .7.5 1.2 1.2 1.2h7.6c.7 0 1.2-.5 1.2-1.2V5.6L9 1.8z" />
    <path d="M9 1.8v3.6h3.8" />
    <path d="M5.5 9h5M5.5 11.3h3.5" />
  </svg>
)

export function IconBranch({ size = 16, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="4" cy="3.5" r="1.8" />
      <circle cx="4" cy="12.5" r="1.8" />
      <circle cx="12" cy="6.5" r="1.8" />
      <path d="M4 5.3v5.4" />
      <path d="M12 8.3c0 2.5-3.2 2.2-6 3.2" />
    </svg>
  )
}

export const IconDownload = ({ size, className }: IconProps) => (
  <svg {...base(size)} className={className}>
    <path d="M8 1.5v8.5M8 10L4.8 6.8M8 10l3.2-3.2M2 11.5v1.8a1.7 1.7 0 0 0 1.7 1.7h8.6a1.7 1.7 0 0 0 1.7-1.7v-1.8" />
  </svg>
)

export const IconUpload = ({ size, className }: IconProps) => (
  <svg {...base(size)} className={className}>
    <path d="M8 10V1.5M8 1.5L4.8 4.7M8 1.5l3.2 3.2M2 11.5v1.8a1.7 1.7 0 0 0 1.7 1.7h8.6a1.7 1.7 0 0 0 1.7-1.7v-1.8" />
  </svg>
)

export const IconContinue = ({ size, className }: IconProps) => (
  <svg {...base(size)} className={className}>
    <path d="M3 5l3.5 3L3 11M8.5 5l3.5 3-3.5 3" />
  </svg>
)

export const IconImage = ({ size, className }: IconProps) => (
  <svg {...base(size)} className={className}>
    <rect x="2" y="2.5" width="12" height="11" rx="2" />
    <circle cx="5.8" cy="6.2" r="1.1" />
    <path d="M2.5 11.5l3.2-3 2.3 2.2 2.5-2.6 3 3" />
  </svg>
)

export const IconFolder = ({ size, className }: IconProps) => (
  <svg {...base(size)} className={className}>
    <path d="M2 4.5c0-.8.7-1.5 1.5-1.5h2.6l1.4 1.6h4.9c.9 0 1.6.7 1.6 1.5v5.4c0 .8-.7 1.5-1.5 1.5h-9C2.7 13 2 12.3 2 11.5v-7z" />
  </svg>
)

export const IconQuote = ({ size, className }: IconProps) => (
  <svg {...base(size)} className={className}>
    <path d="M4.5 3.5h5c1.1 0 2 .9 2 2v3c0 1.1-.9 2-2 2H6.2L4 13V5.5c0-1.1.9-2 2-2h-1.5z" transform="translate(-1 0)" />
  </svg>
)

export const IconCheckSquare = ({ size, className }: IconProps) => (
  <svg {...base(size)} className={className}>
    <rect x="2.5" y="2.5" width="11" height="11" rx="2" />
    <path d="M5.5 8.2l1.8 1.8 3.4-3.8" />
  </svg>
)

export const IconPin = ({ size, className }: IconProps) => (
  <svg {...base(size)} className={className}>
    <path d="M8 2v4.2M5.5 6.2h5M8 6.2V14" />
    <path d="M5.5 6.2c0 1.2 1.1 2.3 2.5 2.3s2.5-1.1 2.5-2.3" />
  </svg>
)

export const IconShare = ({ size, className }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M12 3v12" /><path d="M8 7l4-4 4 4" />
    <path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" />
  </svg>
)

export const IconChart = ({ size, className }: IconProps) => (
  <svg width={size ?? 16} height={size ?? 16} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
    <path d="M4 20V10" />
    <path d="M10 20V4" />
    <path d="M16 20v-7" />
    <path d="M22 20H2" />
  </svg>
)
