/**
 * Task indicator badges for missing documents, attendance issues, overdue invoices
 */

import { IconFile, IconChart, IconCreditCard, IconClock } from './Icons';

interface TaskBadgeProps {
  type: 'missing-docs' | 'low-attendance' | 'overdue-invoice' | 'expiring-contract';
  count?: number;
  size?: 'sm' | 'md';
}

const badgeConfig = {
  'missing-docs': {
    label: 'Missing Docs',
    bgColor: 'bg-red-100',
    textColor: 'text-red-700',
    borderColor: 'border-red-300',
    icon: <IconFile className="w-3.5 h-3.5" />
  },
  'low-attendance': {
    label: 'Low Attendance',
    bgColor: 'bg-amber-100',
    textColor: 'text-amber-700',
    borderColor: 'border-amber-300',
    icon: <IconChart className="w-3.5 h-3.5" />
  },
  'overdue-invoice': {
    label: 'Overdue Invoice',
    bgColor: 'bg-red-100',
    textColor: 'text-red-700',
    borderColor: 'border-red-300',
    icon: <IconCreditCard className="w-3.5 h-3.5" />
  },
  'expiring-contract': {
    label: 'Expiring Soon',
    bgColor: 'bg-amber-100',
    textColor: 'text-amber-700',
    borderColor: 'border-amber-300',
    icon: <IconClock className="w-3.5 h-3.5" />
  }
};

export function TaskBadge({ type, count, size = 'sm' }: TaskBadgeProps) {
  const config = badgeConfig[type];
  const sizeClasses = size === 'sm' ? 'px-2 py-1 text-xs' : 'px-3 py-2 text-sm';

  return (
    <span
      className={`
        inline-flex items-center gap-1.5 rounded border
        ${config.bgColor} ${config.textColor} ${config.borderColor}
        ${sizeClasses} font-medium whitespace-nowrap
      `}
      title={config.label}
    >
      <span className="flex items-center">{config.icon}</span>
      <span>{config.label}</span>
      {count ? <span className="font-semibold">({count})</span> : null}
    </span>
  );
}

/**
 * Inline indicator dot for status awareness
 */
interface TaskIndicatorProps {
  hasIssues: boolean;
  label?: string;
}

export function TaskIndicator({ hasIssues, label }: TaskIndicatorProps) {
  if (!hasIssues) return null;

  return (
    <div className="flex items-center gap-1">
      <span className="inline-block w-2 h-2 bg-red-500 rounded-full animate-pulse" />
      {label && <span className="text-xs text-red-600 font-medium">{label}</span>}
    </div>
  );
}

/**
 * Helper to determine if a learner has missing documents
 */
export function checkMissingDocs(learner: any): boolean {
  if (!learner.document_verification) return false;
  const missing = Object.entries(learner.document_verification).filter(
    ([key, value]) =>
      learner.onboarding_checklist?.[`${key}_required`] &&
      (value === 'missing' || !value)
  );
  return missing.length > 0;
}

/**
 * Helper to determine if learner has low attendance
 */
export function checkLowAttendance(attendanceRate?: number, threshold = 75): boolean {
  return attendanceRate !== undefined && attendanceRate < threshold;
}

/**
 * Helper to determine if invoice is overdue
 */
export function checkOverdueInvoice(status: string): boolean {
  return status === 'overdue';
}

/**
 * Helper to get all task issues for an entity
 */
export function getTaskIssues(
  type: 'learner' | 'applicant' | 'company',
  entity: any
): string[] {
  const issues: string[] = [];

  if (type === 'learner') {
    if (checkMissingDocs(entity)) issues.push('missing-docs');
    if (checkLowAttendance(entity.attendance_rate)) issues.push('low-attendance');
  }

  if (type === 'applicant') {
    if (
      entity.documents &&
      (!entity.documents.cv || !entity.documents.id_copy)
    ) {
      issues.push('missing-docs');
    }
  }

  return issues;
}
