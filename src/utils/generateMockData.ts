import { faker } from '@faker-js/faker';

export type StatusType = 'active' | 'inactive' | 'pending';

export interface DataRow {
  id: string;
  name: string;
  category: string;
  value: number;
  status: StatusType;
  date: string;
}

const STATUSES: StatusType[] = ['active', 'inactive', 'pending'];

/**
 * Generates an array of mock DataRow objects.
 * Uses a seeded-friendly approach (deterministic count, non-deterministic values)
 * so datasets are large and varied enough to exercise sorting/filtering paths.
 */
export const generateMockData = (count: number): DataRow[] => {
  const data: DataRow[] = new Array(count);

  for (let i = 0; i < count; i++) {
    data[i] = {
      id: faker.string.uuid(),
      name: faker.commerce.productName(),
      category: faker.commerce.department(),
      value: Number(faker.number.float({ min: 10, max: 1000, fractionDigits: 2 })),
      status: faker.helpers.arrayElement(STATUSES),
      date: faker.date.recent({ days: 365 }).toISOString().split('T')[0],
    };
  }

  return data;
};

/**
 * Pure sorting function operating on a DataRow array.
 * Kept outside the store so it is trivially unit-testable and reusable.
 */
export const sortData = (
  data: DataRow[],
  column: keyof DataRow | null,
  direction: 'asc' | 'desc'
): DataRow[] => {
  if (!column) return data;

  const sorted = [...data].sort((a, b) => {
    const aVal = a[column];
    const bVal = b[column];

    if (typeof aVal === 'number' && typeof bVal === 'number') {
      return aVal - bVal;
    }

    const aStr = String(aVal).toLowerCase();
    const bStr = String(bVal).toLowerCase();

    if (aStr < bStr) return -1;
    if (aStr > bStr) return 1;
    return 0;
  });

  return direction === 'desc' ? sorted.reverse() : sorted;
};

/**
 * Pure filtering function. Filters are matched as case-insensitive substrings
 * against the string representation of each column's value.
 */
export const filterData = (
  data: DataRow[],
  filters: Partial<Record<keyof DataRow, string>>
): DataRow[] => {
  const activeFilters = Object.entries(filters).filter(([, v]) => v && v.trim() !== '');

  if (activeFilters.length === 0) return data;

  return data.filter((row) =>
    activeFilters.every(([key, value]) => {
      const cell = row[key as keyof DataRow];
      return String(cell).toLowerCase().includes((value as string).toLowerCase());
    })
  );
};
