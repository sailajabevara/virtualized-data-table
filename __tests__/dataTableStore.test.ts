import { useDataTableStore } from '@/store/dataTableStore';
import { DataRow } from '@/utils/generateMockData';

const sampleData: DataRow[] = [
  { id: '1', name: 'Banana', category: 'Food', value: 30, status: 'active', date: '2024-01-01' },
  { id: '2', name: 'Apple', category: 'Food', value: 10, status: 'inactive', date: '2024-03-01' },
  { id: '3', name: 'Cherry', category: 'Beverages', value: 20, status: 'pending', date: '2024-02-01' },
];

// Reset the store to a clean slate before every test so state does not
// leak between test cases.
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

describe('dataTableStore', () => {
  it('initializeData populates both originalData and displayData', () => {
    useDataTableStore.getState().initializeData(sampleData);
    const state = useDataTableStore.getState();
    expect(state.originalData).toHaveLength(3);
    expect(state.displayData).toHaveLength(3);
  });

  it('setSort toggles direction on repeated clicks of the same column', () => {
    useDataTableStore.getState().initializeData(sampleData);

    useDataTableStore.getState().setSort('name');
    expect(useDataTableStore.getState().sortColumn).toBe('name');
    expect(useDataTableStore.getState().sortDirection).toBe('asc');
    expect(useDataTableStore.getState().displayData.map((r) => r.name)).toEqual([
      'Apple',
      'Banana',
      'Cherry',
    ]);

    useDataTableStore.getState().setSort('name');
    expect(useDataTableStore.getState().sortDirection).toBe('desc');
    expect(useDataTableStore.getState().displayData.map((r) => r.name)).toEqual([
      'Cherry',
      'Banana',
      'Apple',
    ]);
  });

  it('setSort resets to ascending when switching to a new column', () => {
    useDataTableStore.getState().initializeData(sampleData);
    useDataTableStore.getState().setSort('name');
    useDataTableStore.getState().setSort('name'); // now desc
    useDataTableStore.getState().setSort('value'); // switch column
    expect(useDataTableStore.getState().sortColumn).toBe('value');
    expect(useDataTableStore.getState().sortDirection).toBe('asc');
  });

  it('setFilter updates displayData without mutating originalData', () => {
    useDataTableStore.getState().initializeData(sampleData);
    useDataTableStore.getState().setFilter('name', 'apple');

    const state = useDataTableStore.getState();
    expect(state.originalData).toHaveLength(3);
    expect(state.displayData).toHaveLength(1);
    expect(state.displayData[0].name).toBe('Apple');
    expect(state.isLoading).toBe(false);
  });

  it('clearFilters restores the full dataset', () => {
    useDataTableStore.getState().initializeData(sampleData);
    useDataTableStore.getState().setFilter('name', 'apple');
    expect(useDataTableStore.getState().displayData).toHaveLength(1);

    useDataTableStore.getState().clearFilters();
    expect(useDataTableStore.getState().displayData).toHaveLength(3);
    expect(useDataTableStore.getState().filters).toEqual({});
  });

  it('combines active filters and sort together', () => {
    useDataTableStore.getState().initializeData(sampleData);
    useDataTableStore.getState().setFilter('category', 'food');
    useDataTableStore.getState().setSort('value');

    const state = useDataTableStore.getState();
    expect(state.displayData.map((r) => r.name)).toEqual(['Apple', 'Banana']);
  });

  it('setFilter with an empty result set produces an empty displayData array', () => {
    useDataTableStore.getState().initializeData(sampleData);
    useDataTableStore.getState().setFilter('name', 'zzz-no-match');
    expect(useDataTableStore.getState().displayData).toHaveLength(0);
  });
});
