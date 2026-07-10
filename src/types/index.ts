import { DataRow } from '@/utils/generateMockData';

export interface TableColumn {
  header: string;
  accessor: keyof DataRow;
  sortable: boolean;
  filterable: boolean;
  /** Tailwind width class, used to keep columns aligned between header/rows */
  width: string;
  /** Hide this column below the given breakpoint ('sm' | 'md') for responsiveness */
  hideBelow?: 'sm' | 'md';
}

export type SortDirection = 'asc' | 'desc';
