import { useEffect, useState } from 'react';
import { useLeadsStore } from '@/features/leads/leadsStore';
import { useDebounce } from '@/hooks/useDebounce';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { LEAD_SOURCES, LEAD_STATUSES, SORT_OPTIONS } from '@/types/lead';

export function LeadsFilters() {
  const { filters, setFilter, setFilters, resetFilters } = useLeadsStore();
  const [searchInput, setSearchInput] = useState(filters.search ?? '');
  const debouncedSearch = useDebounce(searchInput, 400);

  useEffect(() => {
    if ((filters.search ?? '') !== debouncedSearch) {
      setFilters({ search: debouncedSearch, page: 1 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  return (
    <div className="grid gap-3 rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:grid-cols-2 lg:grid-cols-5">
      <Input
        label="Search"
        placeholder="Name or email..."
        value={searchInput}
        onChange={(e) => setSearchInput(e.target.value)}
      />
      <Select
        label="Status"
        placeholder="All statuses"
        value={filters.status ?? ''}
        onChange={(e) => setFilter('status', e.target.value as typeof filters.status)}
        options={LEAD_STATUSES.map((s) => ({ value: s, label: s }))}
      />
      <Select
        label="Source"
        placeholder="All sources"
        value={filters.source ?? ''}
        onChange={(e) => setFilter('source', e.target.value as typeof filters.source)}
        options={LEAD_SOURCES.map((s) => ({ value: s, label: s }))}
      />
      <Select
        label="Sort"
        value={filters.sort ?? 'latest'}
        onChange={(e) => setFilter('sort', e.target.value as (typeof SORT_OPTIONS)[number])}
        options={SORT_OPTIONS.map((s) => ({ value: s, label: s === 'latest' ? 'Latest' : 'Oldest' }))}
      />
      <div className="flex items-end">
        <Button
          variant="outline"
          className="w-full"
          onClick={() => {
            resetFilters();
            setSearchInput('');
          }}
        >
          Reset
        </Button>
      </div>
    </div>
  );
}
