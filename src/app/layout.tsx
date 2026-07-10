import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Virtualized Data Table',
  description: 'A high-performance, accessible data table built with Next.js, Zustand, and TanStack Virtual.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-100 font-sans text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
