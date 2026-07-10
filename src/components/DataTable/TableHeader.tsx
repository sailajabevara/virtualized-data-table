'use client';

import React, { memo } from 'react';
import { TableColumn } from '@/types';
import { DataRow } from '@/utils/generateMockData';

interface TableHeaderProps {
  columns: TableColumn[];
  sortColumn: keyof DataRow | null;
  sortDirection: 'asc' | 'desc';
  onSort: (column: keyof DataRow) => void;
}

const SortIcon = ({ direction }: { direction: 'asc' | 'desc' | null }) => {
  if (!direction) {
    return (
      <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" className="opacity-30">
        <path d="M6 2 L9 6 L3 6 Z" fill="currentColor" />
        <path d="M6 10 L9 6 L3 6 Z" fill="currentColor" />
      </svg>
    );
  }
  return direction === 'asc' ? (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
      <path d="M6 2 L10 8 L2 8 Z" fill="currentColor" />
    </svg>
  ) : (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
      <path d="M6 10 L2 4 L10 4 Z" fill="currentColor" />
    </svg>
  );
};

/**
 * Renders the sticky table header row. Memoized because it only needs to
 * re-render when sort state or the column definitions change — not on
 * every scroll/virtualization tick from the parent.
 */
function TableHeaderBase({ columns, sortColumn, sortDirection, onSort }: TableHeaderProps) {
  return (
    <div
      role="row"
      className="sticky top-0 z-10 flex w-full border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600"
    >
      {columns.map((col) => {
        const isSorted = sortColumn === col.accessor;
        const ariaSort = isSorted ? (sortDirection === 'asc' ? 'ascending' : 'descending') : 'none';
        const hideClass = col.hideBelow === 'sm' ? 'hidden sm:flex' : col.hideBelow === 'md' ? 'hidden md:flex' : 'flex';

        return (
          <div
            key={col.accessor}
            role="columnheader"
            aria-sort={col.sortable ? (ariaSort as React.AriaAttributes['aria-sort']) : undefined}
            className={`${col.width} ${hideClass} items-center px-3 py-3`}
          >
            {col.sortable ? (
              <button
                type="button"
                onClick={() => onSort(col.accessor)}
                className="flex items-center gap-1 rounded px-1 py-0.5 hover:text-brand-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                aria-label={`Sort by ${col.header}${isSorted ? `, currently sorted ${ariaSort}` : ''}`}
              >
                <span>{col.header}</span>
                <SortIcon direction={isSorted ? sortDirection : null} />
              </button>
            ) : (
              <span>{col.header}</span>
            )}
          </div>
        );
      })}
    </div>
  );
}

export const TableHeader = memo(TableHeaderBase);
