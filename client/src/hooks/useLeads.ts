import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { leadsAPI } from '@/features/leads/leadsAPI';
import type {
  CreateLeadInput,
  Lead,
  LeadFilters,
  PaginationMeta,
  UpdateLeadInput,
} from '@/types/lead';

const KEY = 'leads';

interface PaginatedLeads {
  items: Lead[];
  meta: PaginationMeta;
}

export function useLeadsQuery(filters: LeadFilters) {
  return useQuery<PaginatedLeads>({
    queryKey: [KEY, filters],
    queryFn: () => leadsAPI.list(filters),
    placeholderData: (prev: PaginatedLeads | undefined) => prev,
  });
}

export function useLeadQuery(id: string | undefined) {
  return useQuery<Lead>({
    queryKey: [KEY, 'one', id],
    queryFn: () => leadsAPI.getOne(id as string),
    enabled: Boolean(id),
  });
}

export function useCreateLead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateLeadInput) => leadsAPI.create(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: [KEY] }),
  });
}

export function useUpdateLead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateLeadInput }) =>
      leadsAPI.update(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: [KEY] }),
  });
}

export function useDeleteLead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => leadsAPI.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: [KEY] }),
  });
}
