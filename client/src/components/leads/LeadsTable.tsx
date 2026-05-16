import { Link } from 'react-router-dom';
import type { Lead } from '@/types/lead';
import { StatusBadge } from './StatusBadge';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { SkeletonRow, EmptyState, ErrorState } from '@/components/ui/Feedback';
import { formatDate } from '@/utils/formatDate';
import { useAuthStore } from '@/features/auth/authStore';

interface LeadsTableProps {
  leads: Lead[];
  isLoading: boolean;
  isError: boolean;
  onEdit: (lead: Lead) => void;
  onDelete: (lead: Lead) => void;
  onRetry: () => void;
}

export function LeadsTable({ leads, isLoading, isError, onEdit, onDelete, onRetry }: LeadsTableProps) {
  const role = useAuthStore((s) => s.user?.role);

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
        <thead className="bg-slate-50 dark:bg-slate-900/50">
          <tr>
            {['Name', 'Email', 'Status', 'Source', 'Created', 'Actions'].map((h) => (
              <th
                key={h}
                className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-slate-900">
          {isLoading &&
            Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} cols={6} />)}

          {!isLoading && isError && (
            <tr>
              <td colSpan={6}>
                <ErrorState message="Failed to load leads." onRetry={onRetry} />
              </td>
            </tr>
          )}

          {!isLoading && !isError && leads.length === 0 && (
            <tr>
              <td colSpan={6}>
                <EmptyState
                  title="No leads found"
                  description="Try adjusting filters or create a new lead."
                />
              </td>
            </tr>
          )}

          {!isLoading &&
            !isError &&
            leads.map((lead) => (
              <tr key={lead.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                <td className="whitespace-nowrap px-4 py-3 text-sm font-medium">
                  <Link to={`/leads/${lead.id}`} className="hover:text-brand-600">
                    {lead.name}
                  </Link>
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-600 dark:text-slate-300">
                  {lead.email}
                </td>
                <td className="px-4 py-3 text-sm">
                  <StatusBadge status={lead.status} />
                </td>
                <td className="px-4 py-3 text-sm">
                  <Badge tone="neutral">{lead.source}</Badge>
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-500 dark:text-slate-400">
                  {formatDate(lead.createdAt)}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-sm">
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => onEdit(lead)}>
                      Edit
                    </Button>
                    {role === 'admin' && (
                      <Button size="sm" variant="danger" onClick={() => onDelete(lead)}>
                        Delete
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}
