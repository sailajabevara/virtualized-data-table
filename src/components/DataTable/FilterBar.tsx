'use client';

import React, { memo, useState, useCallback, useEffect } from 'react';
import { TableColumn } from '@/types';
import { DataRow } from '@/utils/generateMockData';
import { useDebouncedCallback } from '@/utils/useDebouncedCallback';

interface FilterBarProps {
  columns: TableColumn[];
  onFilterChange: (column: keyof DataRow, value: string) => void;
  onClearFilters: () => void;
  hasActiveFilters: boolean;
}

function FilterInput({
  column,
  onFilterChange,
}: {
  column: TableColumn;
  onFilterChange: (column: keyof DataRow, value: string) => void;
}) {
  const [localValue, setLocalValue] = useState('');
  const debouncedChange = useDebouncedCallback(onFilterChange, 300);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = e.target.value;
      setLocalValue(val);
      debouncedChange(column.accessor, val);
    },
    [column.accessor, debouncedChange]
  );

  return (
    <div className="flex flex-col gap-1">
      <label
        htmlFor={`filter-${column.accessor}`}
        className="text-xs font-medium text-slate-500"
      >
        Filter by {column.header}
      </label>
      <input
        id={`filter-${column.accessor}`}
        type="text"
        value={localValue}
        onChange={handleChange}
        placeholder={`e.g. ${column.header.toLowerCase()}...`}
        aria-label={`Filter by ${column.header}`}
        className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
      />
    </div>
  );
}

function FilterBarBase({ columns, onFilterChange, onClearFilters, hasActiveFilters }: FilterBarProps) {
  const filterableColumns = columns.filter((c) => c.filterable);

  return (
    <div className="flex flex-col gap-3 border-b border-slate-200 bg-white p-4 sm:flex-row sm:items-end sm:gap-4">
      <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2">
        {filterableColumns.map((col) => (
          <FilterInput key={col.accessor} column={col} onFilterChange={onFilterChange} />
        ))}
      </div>
      <button
        type="button"
        onClick={onClearFilters}
        disabled={!hasActiveFilters}
        className="h-fit whitespace-nowrap rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 disabled:cursor-not-allowed disabled:opacity-40"
      >
        Clear filters
      </button>
    </div>
  );
}

export const FilterBar = memo(FilterBarBase);
