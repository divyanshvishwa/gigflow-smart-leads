import { cn } from '@/utils/cn';
import type { LeadStatus } from '@/types/lead';

const statusStyles: Record<LeadStatus, string> = {
  New: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
  Contacted: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  Qualified: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  Lost: 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300',
};

export function StatusBadge({ status }: { status: LeadStatus }) {
  return <span className={cn('badge', statusStyles[status])}>{status}</span>;
}
