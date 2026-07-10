import React from 'react';
import { render, screen, within, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import DataTable from '@/components/DataTable';
import { useDataTableStore } from '@/store/dataTableStore';
import { DataRow, generateMockData } from '@/utils/generateMockData';

const smallDataset: DataRow[] = [
  { id: '1', name: 'Banana Bread', category: 'Bakery', value: 30, status: 'active', date: '2024-01-01' },
  { id: '2', name: 'Apple Pie', category: 'Bakery', value: 10, status: 'inactive', date: '2024-03-01' },
  { id: '3', name: 'Cherry Cola', category: 'Beverages', value: 20, status: 'pending', date: '2024-02-01' },
];

beforeEach(() => {
  useDataTableStore.setState({
    originalData: [],
    displayData: [],
    filters: {},
    sortColumn: null,
    sortDirection: 'asc',
    isLoading: false,
    error: null,
  });
});

describe('DataTable integration', () => {
  it('renders the table grid and column headers', () => {
    useDataTableStore.getState().initializeData(smallDataset);
    render(<DataTable />);

    expect(screen.getByRole('grid', { name: /data table/i })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: /name/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sort by name/i })).toBeInTheDocument();
  });

  it('renders visible rows from displayData', () => {
    useDataTableStore.getState().initializeData(smallDataset);
    render(<DataTable />);

    expect(screen.getByText('Banana Bread')).toBeInTheDocument();
    expect(screen.getByText('Apple Pie')).toBeInTheDocument();
  });

  it('sorts rows when a sortable header is clicked', async () => {
    const user = userEvent.setup();
    useDataTableStore.getState().initializeData(smallDataset);
    render(<DataTable />);

    const sortButton = screen.getByRole('button', { name: /sort by name/i });
    await user.click(sortButton);

    await waitFor(() => {
      expect(useDataTableStore.getState().sortColumn).toBe('name');
    });
    expect(useDataTableStore.getState().displayData[0].name).toBe('Apple Pie');
  });

  it('filters rows via the filter input (debounced)', async () => {
    useDataTableStore.getState().initializeData(smallDataset);
    render(<DataTable />);

    const filterInput = screen.getByLabelText(/filter by name/i);
    fireEvent.change(filterInput, { target: { value: 'apple' } });

    await waitFor(
      () => {
        expect(useDataTableStore.getState().displayData).toHaveLength(1);
      },
      { timeout: 1000 }
    );
    expect(useDataTableStore.getState().displayData[0].name).toBe('Apple Pie');
  });

  it('shows an empty state when filters match nothing', async () => {
    useDataTableStore.getState().initializeData(smallDataset);
    render(<DataTable />);

    const filterInput = screen.getByLabelText(/filter by name/i);
    fireEvent.change(filterInput, { target: { value: 'zzz-no-match' } });

    await waitFor(() => {
      expect(screen.getByText(/no results found/i)).toBeInTheDocument();
    });
  });

  it('clears filters and restores the full dataset', async () => {
    const user = userEvent.setup();
    useDataTableStore.getState().initializeData(smallDataset);
    render(<DataTable />);

    const filterInput = screen.getByLabelText(/filter by name/i);
    fireEvent.change(filterInput, { target: { value: 'apple' } });

    await waitFor(() => {
      expect(useDataTableStore.getState().displayData).toHaveLength(1);
    });

    const clearButton = screen.getByRole('button', { name: /clear filters/i });
    await user.click(clearButton);

    await waitFor(() => {
      expect(useDataTableStore.getState().displayData).toHaveLength(3);
    });
  });

  it('renders correctly with a large (10,000 row) dataset without crashing', () => {
    const largeDataset = generateMockData(10000);
    useDataTableStore.getState().initializeData(largeDataset);
    render(<DataTable />);

    expect(
      screen.getByText((_, element) => element?.textContent === 'Showing 10,000 row(s)')
    ).toBeInTheDocument();
    // Only a virtualized subset should be present in the DOM, not all 10,000.
    const grid = screen.getByRole('grid');
    const renderedRows = within(grid).getAllByRole('row');
    expect(renderedRows.length).toBeLessThan(200);
  });
});
