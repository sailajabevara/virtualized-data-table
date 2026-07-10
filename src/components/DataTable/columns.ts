import { TableColumn } from '@/types';

export const columns: TableColumn[] = [
  { header: 'Name', accessor: 'name', sortable: true, filterable: true, width: 'w-[26%]' },
  { header: 'Category', accessor: 'category', sortable: true, filterable: true, width: 'w-[18%]', hideBelow: 'sm' },
  { header: 'Value ($)', accessor: 'value', sortable: true, filterable: false, width: 'w-[16%]' },
  { header: 'Status', accessor: 'status', sortable: true, filterable: false, width: 'w-[16%]', hideBelow: 'sm' },
  { header: 'Date', accessor: 'date', sortable: true, filterable: false, width: 'w-[18%]', hideBelow: 'md' },
];
