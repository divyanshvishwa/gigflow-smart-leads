import { api } from '@/services/api';
import type { ApiSuccess, PaginationMeta } from '@/types/api';
import type { CreateLeadInput, Lead, LeadFilters, UpdateLeadInput } from '@/types/lead';

function buildParams(filters: LeadFilters): Record<string, string | number> {
  const params: Record<string, string | number> = {};
  if (filters.status) params.status = filters.status;
  if (filters.source) params.source = filters.source;
  if (filters.search) params.search = filters.search;
  if (filters.sort) params.sort = filters.sort;
  if (filters.page) params.page = filters.page;
  if (filters.limit) params.limit = filters.limit;
  return params;
}

export const leadsAPI = {
  async list(filters: LeadFilters): Promise<{ items: Lead[]; meta: PaginationMeta }> {
    const { data } = await api.get<ApiSuccess<Lead[]>>('/leads', { params: buildParams(filters) });
    return { items: data.data, meta: data.meta as PaginationMeta };
  },
  async getOne(id: string): Promise<Lead> {
    const { data } = await api.get<ApiSuccess<Lead>>(`/leads/${id}`);
    return data.data;
  },
  async create(input: CreateLeadInput): Promise<Lead> {
    const { data } = await api.post<ApiSuccess<Lead>>('/leads', input);
    return data.data;
  },
  async update(id: string, input: UpdateLeadInput): Promise<Lead> {
    const { data } = await api.patch<ApiSuccess<Lead>>(`/leads/${id}`, input);
    return data.data;
  },
  async remove(id: string): Promise<void> {
    await api.delete(`/leads/${id}`);
  },
  async exportCSV(filters: Omit<LeadFilters, 'page' | 'limit'>): Promise<Blob> {
    const { data } = await api.get<Blob>('/leads/export', {
      params: buildParams(filters),
      responseType: 'blob',
    });
    return data;
  },
};
