import { create } from 'zustand';

type FiltersState = {
  selectedCompanyId: string;
  setSelectedCompanyId: (id: string) => void;
};

export const useFiltersStore = create<FiltersState>((set) => ({
  selectedCompanyId: 'c1',
  setSelectedCompanyId: (id) => set({ selectedCompanyId: id })
}));
