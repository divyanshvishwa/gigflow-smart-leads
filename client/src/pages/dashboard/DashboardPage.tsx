import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { leadsAPI } from '@/features/leads/leadsAPI';
import { LEAD_STATUSES, type LeadStatus } from '@/types/lead';
import { Spinner } from '@/components/ui/Feedback';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/features/auth/authStore';

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user);
  const query = useQuery({
    queryKey: ['leads', 'overview'],
    queryFn: () => leadsAPI.list({ page: 1, limit: 100 }),
  });

  const counts = LEAD_STATUSES.reduce<Record<LeadStatus, number>>(
    (acc, s) => {
      acc[s] = 0;
      return acc;
    },
    { New: 0, Contacted: 0, Qualified: 0, Lost: 0 },
  );
  query.data?.items.forEach((l) => {
    counts[l.status] += 1;
  });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Welcome{user?.name ? `, ${user.name}` : ''}</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Here is a quick snapshot of your pipeline.
        </p>
      </div>

      {query.isLoading ? (
        <div className="flex justify-center py-12">
          <Spinner />
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {LEAD_STATUSES.map((s) => (
            <div
              key={s}
              className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                {s}
              </div>
              <div className="mt-2 text-3xl font-semibold">{counts[s]}</div>
            </div>
          ))}
        </div>
      )}

      <div>
        <Link to="/leads">
          <Button>Go to leads</Button>
        </Link>
      </div>
    </div>
  );
}
