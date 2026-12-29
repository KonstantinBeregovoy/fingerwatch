import type { Env } from '../createRouter';
import type { BehaviorResult } from './behaviorApi';
import { getSimilarity } from './getSimilarity';
import { parseBehaviorRequest } from './parseBehaviorRequest';

const HOUR_MS = 60 * 60 * 1000;

/**
 * The site promises 14 days at most. Old records are deleted once an hour, so
 * they are old a bit earlier.
 */
const KEEP_MS = 14 * 24 * HOUR_MS - 2 * HOUR_MS;

/** The newest records are enough for a demo and keep the check fast. */
const MAX_COMPARED = 1000;

interface Row {
  id: string;
  vector: string;
}

/** Compares a try with the saved ones and saves it: only numbers and a date. */
export async function postBehavior(request: Request, { DB }: Env) {
  // Other sites cannot send this type without a permission from the server.
  if (request.headers.get('Content-Type') !== 'application/json') {
    return Response.json({ error: 'JSON expected' }, { status: 415 });
  }
  const parsed = parseBehaviorRequest(await request.text());
  if (!parsed) {
    return Response.json({ error: 'Wrong data' }, { status: 400 });
  }
  const { id, vector, ownIds } = parsed;
  const now = Date.now();

  const { results } = await DB.prepare(
    'SELECT id, vector FROM behavior_profiles WHERE created_at > ? AND id <> ? ORDER BY created_at DESC LIMIT ?',
  )
    .bind(now - KEEP_MS, id, MAX_COMPARED)
    .all<Row>();
  const best = (isOwn: boolean) => {
    const rows = results.filter((row) => ownIds.includes(row.id) === isOwn);
    return rows.length > 0
      ? Math.max(
          ...rows.map((row) =>
            getSimilarity(vector, JSON.parse(row.vector) as number[]),
          ),
        )
      : null;
  };
  // No IDs of other records: whoever knows an ID can delete the record.
  const result: BehaviorResult = {
    own: best(true),
    others: best(false),
  };

  // The browser repeats a request with the same ID if the answer was lost.
  await DB.prepare(
    'INSERT OR REPLACE INTO behavior_profiles (id, vector, created_at) VALUES (?, ?, ?)',
  )
    .bind(id, JSON.stringify(vector), now)
    .run();
  return Response.json(result, { status: 201 });
}

/** Deletes one record. Also a success if it was deleted before. */
export async function deleteBehavior(request: Request, { DB }: Env) {
  const id = new URL(request.url).pathname.split('/').at(-1);
  await DB.prepare('DELETE FROM behavior_profiles WHERE id = ?').bind(id).run();
  return new Response(null, { status: 204 });
}

/** Runs on a schedule. */
export async function deleteOldBehavior({ DB }: Env) {
  await DB.prepare('DELETE FROM behavior_profiles WHERE created_at <= ?')
    .bind(Date.now() - KEEP_MS)
    .run();
}
