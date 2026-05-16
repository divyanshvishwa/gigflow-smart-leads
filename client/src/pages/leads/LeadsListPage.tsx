import { useState } from 'react';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { LeadsFilters } from '@/components/leads/LeadsFilters';
import { LeadsTable } from '@/components/leads/LeadsTable';
import { Pagination } from '@/components/leads/Pagination';
import { LeadForm, leadToFormValues, type LeadFormValues } from '@/components/leads/LeadForm';
import { useLeadsStore } from '@/features/leads/leadsStore';
import { useCreateLead, useDeleteLead, useLeadsQuery, useUpdateLead } from '@/hooks/useLeads';
import { leadsAPI } from '@/features/leads/leadsAPI';
import { extractErrorMessage } from '@/services/api';
import type { Lead } from '@/types/lead';

export default function LeadsListPage() {
  const { filters, setFilter } = useLeadsStore();
  const query = useLeadsQuery(filters);
  const createMut = useCreateLead();
  const updateMut = useUpdateLead();
  const deleteMut = useDeleteLead();

  const [createOpen, setCreateOpen] = useState(false);
  const [editLead, setEditLead] = useState<Lead | null>(null);
  const [deleteLead, setDeleteLead] = useState<Lead | null>(null);

  const handleCreate = async (values: LeadFormValues) => {
    try {
      await createMut.mutateAsync(values);
      toast.success('Lead created');
      setCreateOpen(false);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const handleUpdate = async (values: LeadFormValues) => {
    if (!editLead) return;
    try {
      await updateMut.mutateAsync({ id: editLead.id, payload: values });
      toast.success('Lead updated');
      setEditLead(null);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const handleDelete = async () => {
    if (!deleteLead) return;
    try {
      await deleteMut.mutateAsync(deleteLead.id);
      toast.success('Lead deleted');
      setDeleteLead(null);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const handleExport = async () => {
    try {
      const { page: _p, limit: _l, ...rest } = filters;
      void _p;
      void _l;
      const blob = await leadsAPI.exportCSV(rest);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `leads-${Date.now()}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Leads</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Manage your pipeline and track conversions.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExport}>
            Export CSV
          </Button>
          <Button onClick={() => setCreateOpen(true)}>New Lead</Button>
        </div>
      </div>

      <LeadsFilters />

      <div className="rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <LeadsTable
          leads={query.data?.items ?? []}
          isLoading={query.isLoading}
          isError={query.isError}
          onEdit={setEditLead}
          onDelete={setDeleteLead}
          onRetry={() => query.refetch()}
        />
      </div>

      {query.data?.meta && (
        <Pagination meta={query.data.meta} onPageChange={(p) => setFilter('page', p)} />
      )}

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create lead">
        <LeadForm
          onSubmit={handleCreate}
          onCancel={() => setCreateOpen(false)}
          submitLabel="Create"
        />
      </Modal>

      <Modal open={Boolean(editLead)} onClose={() => setEditLead(null)} title="Edit lead">
        {editLead && (
          <LeadForm
            defaultValues={leadToFormValues(editLead)}
            onSubmit={handleUpdate}
            onCancel={() => setEditLead(null)}
            submitLabel="Save"
          />
        )}
      </Modal>

      <Modal
        open={Boolean(deleteLead)}
        onClose={() => setDeleteLead(null)}
        title="Delete lead"
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Are you sure you want to delete <strong>{deleteLead?.name}</strong>? This action cannot be
          undone.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="outline" onClick={() => setDeleteLead(null)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleDelete} isLoading={deleteMut.isPending}>
            Delete
          </Button>
        </div>
      </Modal>
    </div>
  );
}
