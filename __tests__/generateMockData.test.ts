import { generateMockData, sortData, filterData, DataRow } from '@/utils/generateMockData';

describe('generateMockData', () => {
  it('generates the requested number of rows', () => {
    const data = generateMockData(500);
    expect(data).toHaveLength(500);
  });

  it('generates rows with all required fields and correct types', () => {
    const data = generateMockData(10);
    data.forEach((row) => {
      expect(typeof row.id).toBe('string');
      expect(typeof row.name).toBe('string');
      expect(typeof row.category).toBe('string');
      expect(typeof row.value).toBe('number');
      expect(['active', 'inactive', 'pending']).toContain(row.status);
      expect(row.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });
  });

  it('generates unique IDs for each row', () => {
    const data = generateMockData(1000);
    const ids = new Set(data.map((r) => r.id));
    expect(ids.size).toBe(1000);
  });

  it('returns an empty array when count is 0', () => {
    expect(generateMockData(0)).toEqual([]);
  });
});

describe('sortData', () => {
  const sample: DataRow[] = [
    { id: '1', name: 'Banana', category: 'Food', value: 30, status: 'active', date: '2024-01-01' },
    { id: '2', name: 'Apple', category: 'Food', value: 10, status: 'inactive', date: '2024-03-01' },
    { id: '3', name: 'Cherry', category: 'Food', value: 20, status: 'pending', date: '2024-02-01' },
  ];

  it('sorts strings ascending', () => {
    const result = sortData(sample, 'name', 'asc');
    expect(result.map((r) => r.name)).toEqual(['Apple', 'Banana', 'Cherry']);
  });

  it('sorts strings descending', () => {
    const result = sortData(sample, 'name', 'desc');
    expect(result.map((r) => r.name)).toEqual(['Cherry', 'Banana', 'Apple']);
  });

  it('sorts numbers ascending', () => {
    const result = sortData(sample, 'value', 'asc');
    expect(result.map((r) => r.value)).toEqual([10, 20, 30]);
  });

  it('sorts numbers descending', () => {
    const result = sortData(sample, 'value', 'desc');
    expect(result.map((r) => r.value)).toEqual([30, 20, 10]);
  });

  it('returns the array unchanged when column is null', () => {
    const result = sortData(sample, null, 'asc');
    expect(result).toEqual(sample);
  });

  it('does not mutate the original array', () => {
    const original = [...sample];
    sortData(sample, 'value', 'asc');
    expect(sample).toEqual(original);
  });
});

describe('filterData', () => {
  const sample: DataRow[] = [
    { id: '1', name: 'Banana Bread', category: 'Bakery', value: 30, status: 'active', date: '2024-01-01' },
    { id: '2', name: 'Apple Pie', category: 'Bakery', value: 10, status: 'inactive', date: '2024-03-01' },
    { id: '3', name: 'Cherry Cola', category: 'Beverages', value: 20, status: 'pending', date: '2024-02-01' },
  ];

  it('filters case-insensitively by substring', () => {
    const result = filterData(sample, { name: 'apple' });
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('Apple Pie');
  });

  it('applies multiple filters with AND semantics', () => {
    const result = filterData(sample, { name: 'a', category: 'bakery' });
    expect(result.map((r) => r.id).sort()).toEqual(['1', '2']);
  });

  it('returns all rows when filters are empty', () => {
    const result = filterData(sample, {});
    expect(result).toHaveLength(3);
  });

  it('ignores filters with blank/whitespace values', () => {
    const result = filterData(sample, { name: '   ' });
    expect(result).toHaveLength(3);
  });

  it('returns an empty array when nothing matches', () => {
    const result = filterData(sample, { name: 'nonexistent-item-xyz' });
    expect(result).toHaveLength(0);
  });
});
