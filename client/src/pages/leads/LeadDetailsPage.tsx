import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { leadsAPI } from '@/features/leads/leadsAPI';
import { StatusBadge } from '@/components/leads/StatusBadge';
import { Badge } from '@/components/ui/Badge';
import { Spinner, ErrorState } from '@/components/ui/Feedback';
import { formatDate } from '@/utils/formatDate';

export default function LeadDetailsPage() {
  const { id = '' } = useParams<{ id: string }>();
  const query = useQuery({
    queryKey: ['leads', 'detail', id],
    queryFn: () => leadsAPI.getOne(id),
    enabled: Boolean(id),
  });

  if (query.isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Spinner />
      </div>
    );
  }

  if (query.isError || !query.data) {
    return <ErrorState message="Lead not found." onRetry={() => query.refetch()} />;
  }

  const lead = query.data;

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link to="/leads" className="text-sm text-brand-600 hover:underline">
          ← Back to leads
        </Link>
      </div>
      <div className="rounded-lg border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold">{lead.name}</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">{lead.email}</p>
          </div>
          <div className="flex gap-2">
            <StatusBadge status={lead.status} />
            <Badge tone="neutral">{lead.source}</Badge>
          </div>
        </div>
        <dl className="mt-6 grid gap-4 sm:grid-cols-2">
          <Field label="Created at" value={formatDate(lead.createdAt)} />
          <Field label="Updated at" value={formatDate(lead.updatedAt)} />
          <Field label="Lead ID" value={lead.id} mono />
          <Field label="Owner ID" value={lead.ownerId} mono />
        </dl>
      </div>
    </div>
  );
}

function Field({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
        {label}
      </dt>
      <dd
        className={`mt-1 text-sm text-slate-900 dark:text-slate-100 ${mono ? 'font-mono text-xs' : ''}`}
      >
        {value}
      </dd>
    </div>
  );
}
