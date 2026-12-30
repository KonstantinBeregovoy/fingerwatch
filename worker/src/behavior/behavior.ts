import type { Env } from '../createRouter';
import type { BehaviorResult } from './behaviorApi';
import { getLimitKey } from './getLimitKey';
import { getSimilarity } from './getSimilarity';
import { parseBehaviorRequest } from './parseBehaviorRequest';

const HOUR_MS = 60 * 60 * 1000;

/**
 * The site promises 14 days at most. Old records are deleted once an hour, so
 * they are old a bit earlier.
 */
const KEEP_MS = 14 * 24 * HOUR_MS - 2 * HOUR_MS;

/** The newest records of others are enough for a demo and keep it fast. */
const MAX_COMPARED = 1000;

interface Row {
  vector: string;
}

/** Compares a try with the saved ones and saves it: only numbers and a date. */
export async function postBehavior(
  request: Request,
  { DB, BEHAVIOR_LIMIT }: Env,
) {
  // Other sites cannot send this type without a permission from the server.
  if (request.headers.get('Content-Type') !== 'application/json') {
    return Response.json({ error: 'JSON expected' }, { status: 415 });
  }
  // Only for counting: the address is not saved in the database.
  const { success } = await BEHAVIOR_LIMIT.limit({
    key: getLimitKey(request.headers.get('CF-Connecting-IP') ?? 'unknown'),
  });
  if (!success) {
    return Response.json({ error: 'Too many requests' }, { status: 429 });
  }
  const parsed = parseBehaviorRequest(await request.text());
  if (!parsed) {
    return Response.json({ error: 'Wrong data' }, { status: 400 });
  }
  const { id, vector, ownIds } = parsed;
  const now = Date.now();

  // As one value: D1 allows only 100 of them, and there can be 100 IDs.
  const own = JSON.stringify(ownIds);

  // Apart from the others: many new records must not push out the own ones.
  const [ownRows, otherRows] = await Promise.all([
    DB.prepare(
      'SELECT vector FROM behavior_profiles WHERE created_at > ? AND id <> ? AND id IN (SELECT value FROM json_each(?))',
    )
      .bind(now - KEEP_MS, id, own)
      .all<Row>(),
    DB.prepare(
      'SELECT vector FROM behavior_profiles WHERE created_at > ? AND id <> ? AND id NOT IN (SELECT value FROM json_each(?)) ORDER BY created_at DESC LIMIT ?',
    )
      .bind(now - KEEP_MS, id, own, MAX_COMPARED)
      .all<Row>(),
  ]);
  // No IDs of other records: whoever knows an ID can delete the record.
  const result: BehaviorResult = {
    own: getBest(vector, ownRows.results),
    others: getBest(vector, otherRows.results),
  };

  // The browser repeats a request with the same ID if the answer was lost.
  await DB.prepare(
    'INSERT OR REPLACE INTO behavior_profiles (id, vector, created_at) VALUES (?, ?, ?)',
  )
    .bind(id, JSON.stringify(vector), now)
    .run();
  return Response.json(result, { status: 201 });
}

/** Similarity of the closest record, `null` if there are none. */
function getBest(vector: number[], rows: Row[]): number | null {
  return rows.length > 0
    ? Math.max(
        ...rows.map((row) =>
          getSimilarity(vector, JSON.parse(row.vector) as number[]),
        ),
      )
    : null;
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
