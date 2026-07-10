'use client';

import React, { memo } from 'react';
import { DataRow } from '@/utils/generateMockData';
import { TableColumn } from '@/types';

interface TableRowProps {
  row: DataRow;
  columns: TableColumn[];
  rowIndex: number;
  style: React.CSSProperties;
}

const statusStyles: Record<DataRow['status'], string> = {
  active: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  inactive: 'bg-slate-100 text-slate-600 ring-slate-500/20',
  pending: 'bg-amber-50 text-amber-700 ring-amber-600/20',
};

function TableRowBase({ row, columns, rowIndex, style }: TableRowProps) {
  return (
    <div
      role="row"
      aria-rowindex={rowIndex + 2} // +1 for 1-index, +1 for header row
      style={style}
      className={`flex w-full items-center border-b border-slate-100 text-sm ${
        rowIndex % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'
      } hover:bg-brand-50/60 focus-within:bg-brand-50/60`}
      tabIndex={-1}
    >
      {columns.map((col) => {
        const hideClass = col.hideBelow === 'sm' ? 'hidden sm:flex' : col.hideBelow === 'md' ? 'hidden md:flex' : 'flex';
        const value = row[col.accessor];

        return (
          <div
            key={col.accessor}
            role="gridcell"
            className={`${col.width} ${hideClass} items-center truncate px-3 py-2 text-slate-700`}
          >
            {col.accessor === 'status' ? (
              <span
                className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${statusStyles[row.status]}`}
              >
                {row.status}
              </span>
            ) : col.accessor === 'value' ? (
              <span>${(value as number).toFixed(2)}</span>
            ) : (
              <span className="truncate">{String(value)}</span>
            )}
          </div>
        );
      })}
    </div>
  );
}

// Custom comparator: only re-render a row if its underlying data, index,
// or vertical offset actually changed. This is what prevents the entire
// visible window from re-rendering when only one row's data changes.
function areEqual(prev: TableRowProps, next: TableRowProps) {
  return (
    prev.row.id === next.row.id &&
    prev.rowIndex === next.rowIndex &&
    prev.style.transform === next.style.transform &&
    prev.style.height === next.style.height &&
    prev.columns === next.columns
  );
}

export const TableRow = memo(TableRowBase, areEqual);
