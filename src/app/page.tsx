'use client';

import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { generateMockData } from '@/utils/generateMockData';
import { useDataTableStore } from '@/store/dataTableStore';

// DataTable relies on measuring the DOM (via TanStack Virtual), so it is
// loaded client-side only to avoid any SSR/hydration mismatch.
const DataTable = dynamic(() => import('@/components/DataTable'), { ssr: false });

const ROW_COUNT = 10000;

export default function Home() {
  const initializeData = useDataTableStore((s) => s.initializeData);
  const [isGenerating, setIsGenerating] = useState(true);

  useEffect(() => {
    // Generating 10k+ rows synchronously can block paint, so we defer it
    // to the next tick and show a loading state in the meantime.
    setIsGenerating(true);
    const timeout = setTimeout(() => {
      const data = generateMockData(ROW_COUNT);
      initializeData(data);
      setIsGenerating(false);
    }, 0);

    return () => clearTimeout(timeout);
  }, [initializeData]);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold text-slate-900">Analytics Data Table</h1>
        <p className="text-sm text-slate-500">
          {ROW_COUNT.toLocaleString()} rows • virtualized rendering • client-side sort &amp; filter
        </p>
      </header>

      {isGenerating ? (
        <div
          role="status"
          aria-live="polite"
          className="flex h-96 w-full items-center justify-center rounded-lg border border-slate-200 bg-white text-sm text-slate-500 shadow-sm"
        >
          Generating {ROW_COUNT.toLocaleString()} rows of mock data…
        </div>
      ) : (
        <DataTable />
      )}
    </main>
  );
}
