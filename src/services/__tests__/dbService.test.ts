import { addTransaction, getAllTransactions, closeDb } from '@/services/dbService';
import { Transaction } from '@/database/models';

jest.mock('expo-sqlite', () => {
  const state: { rows: Record<string, unknown>[] } = { rows: [] };
  const columns = [
    'id',
    'amount',
    'description',
    'category',
    'type',
    'date',
    'notes',
    'createdAt',
    'updatedAt',
  ];
  const runSync = jest.fn((sql: string, params: unknown[]) => {
    if (sql.startsWith('INSERT INTO "Transaction"')) {
      const row: Record<string, unknown> = {};
      columns.forEach((column, index) => {
        row[column] = params[index];
      });
      state.rows.push(row);
    }
  });
  const db = {
    execSync: jest.fn(),
    getFirstSync: jest.fn(() => ({ user_version: 1 })),
    getAllSync: jest.fn(() => state.rows),
    runSync,
    closeSync: jest.fn(),
  };
  return { openDatabaseSync: jest.fn(() => db), __state: state, __runSync: runSync };
});

const sqliteMock = jest.requireMock('expo-sqlite') as {
  __state: { rows: Record<string, unknown>[] };
  __runSync: jest.Mock;
};

function restoredTransaction(): Transaction {
  return {
    id: 'restored-1',
    amount: 25000,
    description: 'makan bakso',
    category: 'Makanan',
    type: 'expense',
    date: '2024-01-02T03:04:05.000Z',
    notes: 'dari backup',
    createdAt: '2024-01-02T03:04:05.000Z',
    updatedAt: '2024-01-02T03:04:05.000Z',
  } as unknown as Transaction;
}

afterEach(async () => {
  sqliteMock.__state.rows.length = 0;
  sqliteMock.__runSync.mockClear();
  await closeDb();
});

describe('addTransaction with restored backup records', () => {
  it('inserts ISO string dates without throwing', async () => {
    await expect(addTransaction(restoredTransaction())).resolves.toBeUndefined();

    expect(sqliteMock.__runSync).toHaveBeenCalledTimes(1);
    const [, params] = sqliteMock.__runSync.mock.calls[0];
    expect(params).toContain('2024-01-02T03:04:05.000Z');
    expect(params).not.toContain(undefined);
  });

  it('round-trips the restored dates through persistence', async () => {
    await addTransaction(restoredTransaction());

    const [stored] = await getAllTransactions();
    expect(stored.date).toBeInstanceOf(Date);
    expect(stored.createdAt).toBeInstanceOf(Date);
    expect(stored.updatedAt).toBeInstanceOf(Date);
    expect(stored.date.toISOString()).toBe('2024-01-02T03:04:05.000Z');
    expect(stored.createdAt.toISOString()).toBe('2024-01-02T03:04:05.000Z');
    expect(stored.updatedAt.toISOString()).toBe('2024-01-02T03:04:05.000Z');
  });

  it('still accepts Date objects', async () => {
    const date = new Date('2024-05-06T07:08:09.000Z');
    await addTransaction({
      ...restoredTransaction(),
      date,
      createdAt: date,
      updatedAt: date,
    });

    const [stored] = await getAllTransactions();
    expect(stored.date.toISOString()).toBe('2024-05-06T07:08:09.000Z');
  });
});
