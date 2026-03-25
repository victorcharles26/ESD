type P = { className?: string };

export function IconFile({ className = 'w-4 h-4' }: P) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className}>
      <path d="M9.5 1.5H4a1 1 0 00-1 1v11a1 1 0 001 1h8a1 1 0 001-1V4.5L9.5 1.5z" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M9.5 1.5V4.5h3.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IconFileText({ className = 'w-4 h-4' }: P) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className}>
      <path d="M9.5 1.5H4a1 1 0 00-1 1v11a1 1 0 001 1h8a1 1 0 001-1V4.5L9.5 1.5z" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M9.5 1.5V4.5h3.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M5.5 7.5h5M5.5 10h3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

export function IconClock({ className = 'w-4 h-4' }: P) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className}>
      <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.3" />
      <path d="M8 4.5V8l2.5 1.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IconCheck({ className = 'w-4 h-4' }: P) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className}>
      <path d="M3.5 8.5l3 3 6-7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IconCheckCircle({ className = 'w-4 h-4' }: P) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className}>
      <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.3" />
      <path d="M5.5 8l2 2 3.5-4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IconXCircle({ className = 'w-4 h-4' }: P) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className}>
      <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.3" />
      <path d="M6 6l4 4M10 6l-4 4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

export function IconUser({ className = 'w-4 h-4' }: P) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className}>
      <circle cx="8" cy="5" r="3" stroke="currentColor" strokeWidth="1.3" />
      <path d="M2.5 14c0-2.5 2.5-4.5 5.5-4.5s5.5 2 5.5 4.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

export function IconUsers({ className = 'w-4 h-4' }: P) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className}>
      <circle cx="6" cy="5" r="2.5" stroke="currentColor" strokeWidth="1.3" />
      <path d="M1.5 13.5c0-2 2-3.5 4.5-3.5s4.5 1.5 4.5 3.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      <circle cx="11" cy="5.5" r="2" stroke="currentColor" strokeWidth="1.3" />
      <path d="M12 10c1.5.4 2.5 1.3 2.5 3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

export function IconClipboard({ className = 'w-4 h-4' }: P) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className}>
      <rect x="3" y="2.5" width="10" height="12" rx="1.5" stroke="currentColor" strokeWidth="1.3" />
      <path d="M6 2.5V2a1 1 0 011-1h2a1 1 0 011 1v.5" stroke="currentColor" strokeWidth="1.3" />
      <path d="M5.5 6.5h5M5.5 9h3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

export function IconBuilding({ className = 'w-4 h-4' }: P) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className}>
      <rect x="2.5" y="3" width="11" height="11.5" rx="1" stroke="currentColor" strokeWidth="1.3" />
      <path d="M5.5 6h2M8.5 6h2M5.5 8.5h2M8.5 8.5h2M6 11.5v3h4v-3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IconCreditCard({ className = 'w-4 h-4' }: P) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className}>
      <rect x="1.5" y="3.5" width="13" height="9" rx="1.5" stroke="currentColor" strokeWidth="1.3" />
      <path d="M1.5 6.5h13" stroke="currentColor" strokeWidth="1.3" />
      <path d="M4 9.5h3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

export function IconFolder({ className = 'w-4 h-4' }: P) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className}>
      <path d="M1.5 3.5a1 1 0 011-1h3.59a1 1 0 01.7.29l1.42 1.42a1 1 0 00.7.29h4.59a1 1 0 011 1v7a1 1 0 01-1 1h-11a1 1 0 01-1-1v-9z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
    </svg>
  );
}

export function IconFolderOpen({ className = 'w-4 h-4' }: P) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className}>
      <path d="M1.5 3.5a1 1 0 011-1h3.59a1 1 0 01.7.29l1.42 1.42a1 1 0 00.7.29h4.59a1 1 0 011 1v1" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M2 7h11.5a1 1 0 01.97 1.24l-1.2 5A1 1 0 0112.3 14H3.5a1 1 0 01-.97-.76l-1.2-5A1 1 0 012.3 7z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  );
}

export function IconSearch({ className = 'w-4 h-4' }: P) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className}>
      <circle cx="7" cy="7" r="5.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M11 11l3.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function IconPlus({ className = 'w-4 h-4' }: P) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className}>
      <path d="M8 1v14M1 8h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function IconTrash({ className = 'w-4 h-4' }: P) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className}>
      <path d="M2 4h12M5.33 4V2.67a1.33 1.33 0 011.34-1.34h2.66a1.33 1.33 0 011.34 1.34V4m2 0v9.33a1.33 1.33 0 01-1.34 1.34H4.67a1.33 1.33 0 01-1.34-1.34V4h9.34z" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IconUpload({ className = 'w-4 h-4' }: P) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className}>
      <path d="M8 10V2m0 0L5 5m3-3l3 3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M2.5 11v2a1 1 0 001 1h9a1 1 0 001-1v-2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IconDownload({ className = 'w-4 h-4' }: P) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className}>
      <path d="M8 2v8m0 0l3-3m-3 3L5 7" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M2.5 11v2a1 1 0 001 1h9a1 1 0 001-1v-2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IconGraduationCap({ className = 'w-4 h-4' }: P) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className}>
      <path d="M8 1.5L1 5.5l7 4 7-4-7-4z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
      <path d="M3.5 7.5v4c0 1.5 2 2.5 4.5 2.5s4.5-1 4.5-2.5v-4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M15 5.5v4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

export function IconList({ className = 'w-4 h-4' }: P) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className}>
      <path d="M5 3h9M5 8h9M5 13h9M2 3h.01M2 8h.01M2 13h.01" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function IconGrid({ className = 'w-4 h-4' }: P) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className}>
      <rect x="1.5" y="1.5" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.3" />
      <rect x="9.5" y="1.5" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.3" />
      <rect x="1.5" y="9.5" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.3" />
      <rect x="9.5" y="9.5" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}

export function IconContract({ className = 'w-4 h-4' }: P) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className}>
      <path d="M9.5 1.5H4a1 1 0 00-1 1v11a1 1 0 001 1h8a1 1 0 001-1V4.5L9.5 1.5z" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M9.5 1.5V4.5h3.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M5.5 7.5h5M5.5 10h3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

export function IconDashboard({ className = 'w-4 h-4' }: P) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className}>
      <rect x="1.5" y="1.5" width="5.5" height="6" rx="1" stroke="currentColor" strokeWidth="1.3" />
      <rect x="9" y="1.5" width="5.5" height="3.5" rx="1" stroke="currentColor" strokeWidth="1.3" />
      <rect x="1.5" y="9.5" width="5.5" height="5" rx="1" stroke="currentColor" strokeWidth="1.3" />
      <rect x="9" y="7" width="5.5" height="7.5" rx="1" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}

export function IconChart({ className = 'w-4 h-4' }: P) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className}>
      <rect x="1" y="9" width="3" height="5.5" rx=".5" stroke="currentColor" strokeWidth="1.3" />
      <rect x="6.5" y="5" width="3" height="9.5" rx=".5" stroke="currentColor" strokeWidth="1.3" />
      <rect x="12" y="1.5" width="3" height="13" rx=".5" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}

export function IconDollar({ className = 'w-4 h-4' }: P) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className}>
      <path d="M8 1v14" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      <path d="M11 4.5H6.5a2 2 0 000 4h3a2 2 0 010 4H5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IconArrowLeft({ className = 'w-4 h-4' }: P) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className}>
      <path d="M10 3L5 8l5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IconArrowRight({ className = 'w-4 h-4' }: P) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className}>
      <path d="M6 3l5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IconEdit({ className = 'w-4 h-4' }: P) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className}>
      <path d="M11.5 1.5l3 3L5 14H2v-3l9.5-9.5z" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M9.5 3.5l3 3" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}

export function IconFilter({ className = 'w-4 h-4' }: P) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className}>
      <path d="M1.5 2.5h13l-5 5.5v4.5l-3 2V8L1.5 2.5z" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IconCalendar({ className = 'w-4 h-4' }: P) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className}>
      <rect x="1.5" y="2.5" width="13" height="12" rx="1.5" stroke="currentColor" strokeWidth="1.3" />
      <path d="M1.5 6.5h13" stroke="currentColor" strokeWidth="1.3" />
      <path d="M5 1v3M11 1v3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

export function IconReceipt({ className = 'w-4 h-4' }: P) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className}>
      <path d="M3 1.5v13l1.5-1 1.5 1 1.5-1L9 14.5l1.5-1 1.5 1 1-1V1.5l-1 1-1.5-1L10 2.5 8.5 1.5 7 2.5 5.5 1.5 4 2.5 3 1.5z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M5.5 6h5M5.5 8.5h5M5.5 11h3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

export function IconAlertCircle({ className = 'w-4 h-4' }: P) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className}>
      <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.3" />
      <path d="M8 5v3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="8" cy="11" r=".75" fill="currentColor" />
    </svg>
  );
}

export function IconShield({ className = 'w-4 h-4' }: P) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className}>
      <path d="M8 1L2 3.5v4c0 3.5 2.5 6 6 7.5 3.5-1.5 6-4 6-7.5v-4L8 1z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
    </svg>
  );
}

export function IconTrendUp({ className = 'w-4 h-4' }: P) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className}>
      <path d="M1.5 12.5l4.5-5 3 3 5.5-7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10 3.5h4.5V8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IconTarget({ className = 'w-4 h-4' }: P) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className}>
      <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.3" />
      <circle cx="8" cy="8" r="3.5" stroke="currentColor" strokeWidth="1.3" />
      <circle cx="8" cy="8" r="1" fill="currentColor" />
    </svg>
  );
}

export function IconMail({ className = 'w-4 h-4' }: P) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className}>
      <rect x="1.5" y="3" width="13" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.3" />
      <path d="M1.5 4.5L8 9l6.5-4.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IconSettings({ className = 'w-4 h-4' }: P) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className}>
      <circle cx="8" cy="8" r="2.5" stroke="currentColor" strokeWidth="1.3" />
      <path d="M8 1v2M8 13v2M1 8h2M13 8h2M3.05 3.05l1.41 1.41M11.54 11.54l1.41 1.41M3.05 12.95l1.41-1.41M11.54 4.46l1.41-1.41" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

export function IconExternalLink({ className = 'w-4 h-4' }: P) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className}>
      <path d="M12 8.5v4a1.5 1.5 0 01-1.5 1.5h-7A1.5 1.5 0 012 12.5v-7A1.5 1.5 0 013.5 4H7" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10 2h4v4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M7 9L14 2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

export function IconEye({ className = 'w-4 h-4' }: P) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className}>
      <path d="M1 8s2.5-5 7-5 7 5 7 5-2.5 5-7 5-7-5-7-5z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
      <circle cx="8" cy="8" r="2" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}

export function IconLock({ className = 'w-4 h-4' }: P) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className}>
      <rect x="3" y="7" width="10" height="7.5" rx="1.5" stroke="currentColor" strokeWidth="1.3" />
      <path d="M5 7V5a3 3 0 016 0v2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

export function IconUnlock({ className = 'w-4 h-4' }: P) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className}>
      <rect x="3" y="7" width="10" height="7.5" rx="1.5" stroke="currentColor" strokeWidth="1.3" />
      <path d="M5 7V5a3 3 0 016 0" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

export function IconChevronDown({ className = 'w-4 h-4' }: P) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className}>
      <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
