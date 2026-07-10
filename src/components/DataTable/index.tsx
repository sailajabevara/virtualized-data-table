'use client';

import React, { useCallback, useMemo, useRef } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { useDataTableStore } from '@/store/dataTableStore';
import { DataRow } from '@/utils/generateMockData';
import { columns } from './columns';
import { TableHeader } from './TableHeader';
import { TableRow } from './TableRow';
import { FilterBar } from './FilterBar';
import { LoadingOverlay, EmptyState, ErrorState } from './StatusViews';

const ROW_HEIGHT = 44;
const VIEWPORT_HEIGHT = 560;

export default function DataTable() {
  const parentRef = useRef<HTMLDivElement>(null);

  // Scoped selectors: each component only subscribes to the slices of
  // state it actually needs, so (for example) typing in a filter input
  // does not re-render components that only care about sort state.
  const displayData = useDataTableStore((s) => s.displayData);
  const sortColumn = useDataTableStore((s) => s.sortColumn);
  const sortDirection = useDataTableStore((s) => s.sortDirection);
  const isLoading = useDataTableStore((s) => s.isLoading);
  const error = useDataTableStore((s) => s.error);
  const filters = useDataTableStore((s) => s.filters);
  const setFilter = useDataTableStore((s) => s.setFilter);
  const clearFilters = useDataTableStore((s) => s.clearFilters);
  const setSort = useDataTableStore((s) => s.setSort);

  const hasActiveFilters = useMemo(
    () => Object.values(filters).some((v) => v && v.trim() !== ''),
    [filters]
  );

  const rowVirtualizer = useVirtualizer({
    count: displayData.length,
    getScrollElement: () => parentRef.current,
    estimateSize: useCallback(() => ROW_HEIGHT, []),
    overscan: 10,
  });

  const virtualItems = rowVirtualizer.getVirtualItems();

  // Keyboard support: Home/End jump to first/last row when focus is
  // inside the scroll container, satisfying the "fully keyboard
  // navigable" requirement without hijacking normal Tab order.
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (!parentRef.current) return;
      if (e.key === 'Home') {
        e.preventDefault();
        rowVirtualizer.scrollToIndex(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        rowVirtualizer.scrollToIndex(displayData.length - 1);
      }
    },
    [rowVirtualizer, displayData.length]
  );

  return (
    <div className="w-full overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
      <FilterBar
        columns={columns}
        onFilterChange={setFilter}
        onClearFilters={clearFilters}
        hasActiveFilters={hasActiveFilters}
      />

      <div className="relative">
        {isLoading && <LoadingOverlay />}

        {error ? (
          <ErrorState message={error} />
        ) : (
          <div
            ref={parentRef}
            role="grid"
            aria-rowcount={displayData.length + 1}
            aria-label="Data table"
            tabIndex={0}
            onKeyDown={handleKeyDown}
            className="overflow-auto focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-500"
            style={{ height: VIEWPORT_HEIGHT }}
          >
            <TableHeader
              columns={columns}
              sortColumn={sortColumn}
              sortDirection={sortDirection}
              onSort={setSort}
            />

            {displayData.length === 0 && !isLoading ? (
              <EmptyState />
            ) : (
              <div style={{ height: rowVirtualizer.getTotalSize(), position: 'relative' }}>
                {virtualItems.map((virtualRow) => {
                  const row: DataRow = displayData[virtualRow.index];
                  return (
                    <TableRow
                      key={row.id}
                      row={row}
                      columns={columns}
                      rowIndex={virtualRow.index}
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: `${virtualRow.size}px`,
                        transform: `translateY(${virtualRow.start}px)`,
                      }}
                    />
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-4 py-2 text-xs text-slate-500">
        <span>
          Showing <strong className="text-slate-700">{displayData.length.toLocaleString()}</strong> row(s)
        </span>
        <span>Virtualized • {ROW_HEIGHT}px row height</span>
      </div>
    </div>
  );
}
