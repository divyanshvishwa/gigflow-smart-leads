import { create } from 'zustand';
import type { LeadFilters } from '@/types/lead';

interface LeadsState {
  filters: LeadFilters;
  setFilter: <K extends keyof LeadFilters>(key: K, value: LeadFilters[K]) => void;
  setFilters: (filters: Partial<LeadFilters>) => void;
  resetFilters: () => void;
}

const initial: LeadFilters = {
  status: '',
  source: '',
  search: '',
  sort: 'latest',
  page: 1,
  limit: 10,
};

export const useLeadsStore = create<LeadsState>((set) => ({
  filters: initial,
  setFilter: (key, value) =>
    set((s) => ({
      filters: { ...s.filters, [key]: value, page: key === 'page' ? (value as number) : 1 },
    })),
  setFilters: (filters) => set((s) => ({ filters: { ...s.filters, ...filters } })),
  resetFilters: () => set({ filters: initial }),
}));
