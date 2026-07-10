import { create } from 'zustand';
import { DataRow, filterData, sortData } from '@/utils/generateMockData';
import { SortDirection } from '@/types';

export interface DataTableState {
  originalData: DataRow[];
  displayData: DataRow[];
  filters: Partial<Record<keyof DataRow, string>>;
  sortColumn: keyof DataRow | null;
  sortDirection: SortDirection;
  isLoading: boolean;
  error: string | null;

  // actions
  initializeData: (data: DataRow[]) => void;
  setFilter: (column: keyof DataRow, value: string) => void;
  clearFilters: () => void;
  setSort: (column: keyof DataRow) => void;
  applyFiltersAndSort: () => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

/**
 * Centralized store for all DataTable state: raw data, derived/display data,
 * active filters, sort criteria, and UI status flags (loading/error).
 *
 * Design notes:
 * - originalData is never mutated; displayData is always derived from it via
 *   applyFiltersAndSort(), so filtering/sorting is idempotent and reversible
 *   (e.g. clearing a filter recovers the full original set).
 * - Components subscribe to only the slices of state they need (see
 *   selector usage in components), which combined with Zustand's default
 *   shallow-comparison-free subscription model keeps re-renders scoped to
 *   the parts of the tree that actually changed.
 */
export const useDataTableStore = create<DataTableState>((set, get) => ({
  originalData: [],
  displayData: [],
  filters: {},
  sortColumn: null,
  sortDirection: 'asc',
  isLoading: false,
  error: null,

  initializeData: (data) => {
    try {
      set({ originalData: data, displayData: data, error: null });
    } catch (err) {
      set({ error: 'Failed to initialize table data.' });
    }
  },

  setFilter: (column, value) => {
    set((state) => ({
      filters: { ...state.filters, [column]: value },
      isLoading: true,
    }));
    get().applyFiltersAndSort();
  },

  clearFilters: () => {
    set({ filters: {}, isLoading: true });
    get().applyFiltersAndSort();
  },

  setSort: (column) => {
    set((state) => {
      const isSameColumn = state.sortColumn === column;
      const nextDirection: SortDirection = isSameColumn && state.sortDirection === 'asc' ? 'desc' : 'asc';
      return {
        sortColumn: column,
        sortDirection: nextDirection,
        isLoading: true,
      };
    });
    get().applyFiltersAndSort();
  },

  applyFiltersAndSort: () => {
    try {
      const { originalData, filters, sortColumn, sortDirection } = get();
      const filtered = filterData(originalData, filters);
      const sorted = sortData(filtered, sortColumn, sortDirection);
      set({ displayData: sorted, isLoading: false, error: null });
    } catch (err) {
      set({
        isLoading: false,
        error: 'Something went wrong while processing the table data.',
      });
    }
  },

  setLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),
}));
