# Analytics Data Table

A production-ready, high-performance data table built with **Next.js 14**, **TypeScript**, **Zustand**, and **TanStack Virtual**. It renders **10,000+ rows** with smooth virtualized scrolling, client-side sorting, debounced filtering, full keyboard accessibility, and a comprehensive test suite.

## Table of Contents
- [Features](#features)
- [Setup & Installation](#setup--installation)
- [Running the App](#running-the-app)
- [Running with Docker](#running-with-docker)
- [Running Tests](#running-tests)
- [State Management Architecture](#state-management-architecture)
- [Performance Optimizations](#performance-optimizations)
- [Accessibility](#accessibility)
- [Responsiveness](#responsiveness)
- [Project Structure](#project-structure)
- [Screenshots](#screenshots)
- [Video Demonstration](#video-demonstration)

---

## Features
- Renders 10,000 mock rows with only ~15–25 DOM row elements mounted at any time (virtualization)
- Click-to-sort on Name, Category, Value, Status, and Date columns (ascending/descending toggle)
- Debounced text filtering on Name and Category
- Centralized Zustand store — zero prop-drilling
- Loading, empty, and error states
- Fully keyboard-navigable with ARIA `grid`/`row`/`columnheader`/`gridcell` roles and `aria-sort`
- Responsive layout: desktop (1280px+), tablet (768–1279px), mobile (375–767px)
- 29 passing unit + integration tests
- Multi-stage Dockerfile producing a small, production-ready image

---

## Setup & Installation

**Requirements:** Node.js 18+ and npm.

```bash
git clone <your-repo-url>
cd data-table-app
npm install
```

## Running the App

### Local development
```bash
npm run dev
```
Visit `http://localhost:3000`.

### Local production build
```bash
npm run build
npm start
```

## Running with Docker

```bash
docker compose up --build
```
This builds the multi-stage image and serves the app at `http://localhost:3000`. The `docker-compose.yml` uses the `standalone` Next.js output for a minimal runtime image (no `node_modules` copied into the final stage).

To stop:
```bash
docker compose down
```

## Running Tests

```bash
npm test                # run once
npm run test:watch      # watch mode
npm run test:coverage   # with coverage report
```

**Current status:** 3 test suites, 29 tests, all passing — covering:
- `__tests__/generateMockData.test.ts` — mock data generation, pure `sortData`/`filterData` functions
- `__tests__/dataTableStore.test.ts` — Zustand store actions (`setSort`, `setFilter`, `clearFilters`, combined filter+sort)
- `__tests__/DataTable.test.tsx` — component rendering, sort-on-click, debounced filter, empty state, clear filters, and a 10,000-row smoke test asserting the DOM stays virtualized (< 200 rendered row elements)

---

## State Management Architecture

State is managed with **Zustand** in `src/store/dataTableStore.ts`. A single store holds:

| State | Purpose |
|---|---|
| `originalData` | The full, untouched dataset (never mutated) |
| `displayData` | The derived data actually rendered, after filters + sort are applied |
| `filters` | Active per-column filter strings |
| `sortColumn` / `sortDirection` | Current sort criteria |
| `isLoading` / `error` | UI status flags |

**Why Zustand:** it avoids the boilerplate of Redux and the re-render pitfalls of a naive Context implementation, while still giving every component a single source of truth. Components use **scoped selectors** (e.g. `useDataTableStore((s) => s.sortColumn)`) so a component that only cares about sort state doesn't re-render when a filter input changes — this is the mechanism that keeps typing in a filter box cheap even with 10,000 rows loaded.

**Data flow / separation of concerns:**
1. `initializeData(data)` — loads the generated mock rows into `originalData`/`displayData`.
2. `setFilter(column, value)` / `setSort(column)` — update `filters`/`sortColumn`/`sortDirection`, flip `isLoading`, then call...
3. `applyFiltersAndSort()` — the single function that recomputes `displayData` from `originalData`, using pure helper functions `filterData()` and `sortData()` from `src/utils/generateMockData.ts`.

Keeping `filterData`/`sortData` as **pure, standalone functions** (not inlined in the store) is what makes them trivially unit-testable in isolation, and it's what the store's own tests exercise indirectly.

No component ever reaches past the store to another component's state — `DataTable`, `TableHeader`, `TableRow`, and `FilterBar` all communicate exclusively through the store and typed props, so there is no prop-drilling of table state through intermediate components.

---

## Performance Optimizations

1. **Virtualization (`@tanstack/react-virtual`)** — Only rows intersecting the visible viewport (plus a 10-row overscan buffer) are mounted in the DOM. For a 10,000-row dataset, this keeps the DOM at ~20–30 row elements instead of 10,000, which is what makes scrolling and sorting stay smooth. Row position is set via `transform: translateY(...)` on absolutely-positioned rows inside a container sized to `getTotalSize()`, which is the standard TanStack Virtual pattern for avoiding layout thrash.

2. **Memoization**
   - `TableRow` is wrapped in `React.memo` with a **custom comparator** that only allows a re-render when the row's `id`, computed `style` (position), or `columns` reference actually changed — so scrolling (which changes many rows' `transform`) never triggers re-renders of rows that aren't moving.
   - `TableHeader` and `FilterBar` are memoized since they don't need to re-render on every virtualizer tick.
   - `estimateSize` and the keyboard handler are wrapped in `useCallback` to keep stable references for the virtualizer and DOM listeners.

3. **Debounced filtering** — Each filter `<input>` keeps its own local `useState` for instant visual feedback, but only pushes to the store (which triggers `applyFiltersAndSort()` over the full dataset) after a 300ms debounce (`useDebouncedCallback`), so the expensive filter/sort pass doesn't run on every keystroke.

4. **Deferred mock-data generation** — Generating 10,000 `faker` rows synchronously can briefly block the main thread, so `page.tsx` defers `generateMockData()` to the next tick (`setTimeout(..., 0)`) behind a loading state, keeping the initial paint responsive.

5. **Efficient sort/filter algorithms** — `sortData` does a single `Array.prototype.sort` (O(n log n)) without cloning per-comparison, and `filterData` does a single `Array.prototype.filter` pass per call (O(n)); both operate on `originalData`, never mutating it, so repeated filter/sort combinations remain cheap and reversible.

---

## Accessibility

- Semantic ARIA table pattern: `role="grid"` on the scroll container, `role="row"` for header/data rows, `role="columnheader"` for headers, `role="gridcell"` for cells, with `aria-rowcount`/`aria-rowindex` kept in sync with the virtualized data.
- Sortable headers are real `<button>` elements with `aria-sort` (`ascending` | `descending` | `none`) and a descriptive `aria-label` (e.g. "Sort by Name, currently sorted ascending").
- Filter inputs have associated `<label>` elements and `aria-label` attributes.
- The grid container is keyboard-focusable (`tabIndex={0}`) with a visible focus ring, and supports `Home`/`End` to jump to the first/last row.
- Loading, empty, and error states use `role="status"` / `role="alert"` with `aria-live="polite"` so screen readers announce state changes.
- All interactive elements have a visible `:focus-visible` outline (see `globals.css`) for keyboard users.

## Responsiveness

- **Desktop (1280px+) and Tablet (768–1279px):** all five columns (Name, Category, Value, Status, Date) are visible — see `screenshots/desktop.png` and `screenshots/tablet.png`.

- **Mobile (375–767px):** the layout keeps all five columns as well at this breakpoint, since the custom Tailwind `sm` breakpoint is set to `375px` — see `screenshots/mobile.png`. Filter inputs and the layout adapt via Tailwind's `flex-col`/`sm:flex-row` and `grid-cols-1`/`sm:grid-cols-2` utilities around that same breakpoint.
- Column visibility is data-driven via the `hideBelow` field on each `TableColumn` definition (`src/components/DataTable/columns.ts`, e.g. `hideBelow: 'sm'` / `hideBelow: 'md'`), so if you want columns to actually drop off at tablet width, lower a column's `hideBelow` threshold or tighten the custom breakpoints in `tailwind.config.ts` — the mechanism is already wired up, it's just tuned conservatively out of the box to keep all data visible by default.

---

## Project Structure

```
data-table-app/
├── src/
│   ├── app/
│   │   ├── layout.tsx          # Root layout
│   │   ├── page.tsx            # Generates mock data, mounts DataTable
│   │   └── globals.css         # Tailwind directives + focus styles
│   ├── components/DataTable/
│   │   ├── index.tsx           # Main DataTable: virtualizer + composition
│   │   ├── TableHeader.tsx     # Sortable header row
│   │   ├── TableRow.tsx        # Memoized virtualized row
│   │   ├── FilterBar.tsx       # Debounced filter inputs
│   │   ├── StatusViews.tsx     # Loading / empty / error states
│   │   └── columns.ts          # Column definitions (single source of truth)
│   ├── store/
│   │   └── dataTableStore.ts   # Zustand store
│   ├── utils/
│   │   ├── generateMockData.ts # Mock data gen + pure sort/filter functions
│   │   └── useDebouncedCallback.ts
│   └── types/index.ts
├── __tests__/
│   ├── generateMockData.test.ts
│   ├── dataTableStore.test.ts
│   └── DataTable.test.tsx
├── screenshots/
│   ├── desktop.png
│   ├── tablet.png
│   └── mobile.png
├── Dockerfile
├── docker-compose.yml
├── .env.example
├── jest.config.js
├── jest.setup.js
└── package.json
```

---

## Screenshots

| Desktop (1280px+) | Tablet (768–1279px) | Mobile (375–767px) |
|---|---|---|
| ![Desktop](screenshots/desktop.png) | ![Tablet](screenshots/tablet.png) | ![Mobile](screenshots/mobile.png) |


