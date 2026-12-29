/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const MIGRATION = join(
  import.meta.dirname,
  '../../migrations/0001_behavior_profiles.sql',
);

type Value = string | number;

/** D1 is SQLite too. Only the methods that the API uses, for tests. */
export function createTestDb() {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec(readFileSync(MIGRATION, 'utf8'));

  const prepare = (query: string) => ({
    bind: (...values: Value[]) => ({
      all: () =>
        Promise.resolve({ results: sqlite.prepare(query).all(...values) }),
      run: () => Promise.resolve(sqlite.prepare(query).run(...values)),
    }),
  });
  return {
    DB: { prepare } as unknown as D1Database,
    getRows: () => sqlite.prepare('SELECT * FROM behavior_profiles').all(),
  };
}
