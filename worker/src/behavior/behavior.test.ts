import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { deleteBehavior, deleteOldBehavior, postBehavior } from './behavior';
import { VECTOR_LENGTH } from './behaviorApi';
import type { BehaviorResult } from './behaviorApi';
import { createTestDb } from './createTestDb';

const ID = '3b241101-e2bb-4255-8caf-4136c566a962';

const DAY_MS = 24 * 60 * 60 * 1000;

/** The first numbers, then zeros. */
const createVector = (...start: number[]) =>
  Array.from({ length: VECTOR_LENGTH }, (_, i) => start[i] ?? 0);

const createId = () => crypto.randomUUID();

/** A valid request with some fields replaced. */
const createBody = (changes: object) => ({
  id: createId(),
  vector: createVector(1),
  ownIds: [],
  ...changes,
});

let db: ReturnType<typeof createTestDb>;

function post(body: unknown, type = 'application/json') {
  return postBehavior(
    new Request('https://example.com/api/behavior', {
      method: 'POST',
      headers: { 'Content-Type': type },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    }),
    db,
  );
}

async function save(vector: number[], ownIds: string[] = [], id = createId()) {
  const response = await post({ id, vector, ownIds });
  return { id, ...((await response.json()) as BehaviorResult) };
}

beforeEach(() => {
  vi.useFakeTimers();
  db = createTestDb();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('postBehavior', () => {
  it('saves only the numbers, a random ID and the date', async () => {
    const vector = createVector(1, -0.5);

    const response = await post(createBody({ id: ID, vector }));

    expect(await response.json()).toEqual({ own: null, others: null });
    expect(db.getRows()).toEqual([
      {
        id: ID,
        vector: JSON.stringify(vector),
        created_at: Date.now(),
      },
    ]);
  });

  it('finds the most similar own and foreign records', async () => {
    const own = [
      await save(createVector(1, 1)),
      await save(createVector(1, -1)),
    ];
    await save(createVector(2, 1.5));
    await save(createVector(-1, -1));

    const result = await save(
      createVector(1.5, 2),
      own.map(({ id }) => id),
    );

    expect(result.own).toBeCloseTo(7 / (5 * Math.SQRT2));
    expect(result.others).toBeCloseTo(0.96);
  });

  it('finds an own record behind more than 1000 newer ones', async () => {
    const own = await save(createVector(1));
    vi.advanceTimersByTime(1);
    const insert = db.DB.prepare(
      'INSERT INTO behavior_profiles (id, vector, created_at) VALUES (?, ?, ?)',
    );
    const vector = JSON.stringify(createVector(0, 1));
    for (let i = 0; i < 1001; i++) {
      await insert.bind(createId(), vector, Date.now()).run();
    }

    expect((await save(createVector(1), [own.id])).own).toBe(1);
  });

  it('stops too many tries from one address and saves nothing', async () => {
    const limit = vi.fn(() => Promise.resolve({ success: false }));
    const request = new Request('https://example.com/api/behavior', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'CF-Connecting-IP': '203.0.113.7',
      },
      body: JSON.stringify(createBody({})),
    });

    const response = await postBehavior(request, {
      ...db,
      BEHAVIOR_LIMIT: { limit },
    });

    expect(response.status).toBe(429);
    expect(limit).toHaveBeenCalledWith({ key: '203.0.113.7' });
    expect(db.getRows()).toEqual([]);
  });

  it('replaces the record when a request is repeated', async () => {
    await save(createVector(1), [], ID);

    const result = await save(createVector(1), [ID], ID);

    expect(result).toEqual({ id: ID, own: null, others: null });
    expect(db.getRows()).toHaveLength(1);
  });

  it('does not compare with a record that should be deleted by now', async () => {
    await save(createVector(1));
    vi.advanceTimersByTime(14 * DAY_MS);

    expect((await save(createVector(1))).others).toBeNull();
  });

  it.each([
    ['no JSON', '{'],
    ['no object', 'null'],
    ['no ID', createBody({ id: undefined })],
    ['a wrong ID', createBody({ id: 'a' })],
    ['no vector', createBody({ vector: undefined })],
    ['no own IDs', createBody({ ownIds: undefined })],
    ['a short vector', createBody({ vector: [1] })],
    ['a large number', createBody({ vector: createVector(3.1) })],
    ['a text', createBody({ vector: [...createVector(1).slice(1), '1'] })],
    ['only zeros', createBody({ vector: createVector() })],
    ['wrong own IDs', createBody({ ownIds: ['a'] })],
    ['many own IDs', createBody({ ownIds: Array(101).fill(ID) })],
    ['a long body', `${' '.repeat(6000)}{}`],
  ])('refuses %s', async (_, body) => {
    expect((await post(body)).status).toBe(400);
    expect(db.getRows()).toEqual([]);
  });

  it('takes as many own IDs as the site sends', async () => {
    const body = createBody({ ownIds: Array(100).fill(ID) });

    expect((await post(body)).status).toBe(201);
  });

  it('refuses a type that any site can send', async () => {
    expect((await post(createBody({}), 'text/plain')).status).toBe(415);
  });
});

it('deleteBehavior deletes one record and may be repeated', async () => {
  const { id } = await save(createVector(1));
  const other = await save(createVector(1));
  const request = new Request(`https://example.com/api/behavior/${id}`);

  expect((await deleteBehavior(request, db)).status).toBe(204);
  expect((await deleteBehavior(request, db)).status).toBe(204);
  expect(db.getRows()).toMatchObject([{ id: other.id }]);
});

it('deleteOldBehavior deletes records before they are 14 days old', async () => {
  await save(createVector(1));
  vi.advanceTimersByTime(DAY_MS);
  const { id } = await save(createVector(1));
  // The last hourly run before the first record is 14 days old.
  vi.advanceTimersByTime(13 * DAY_MS - DAY_MS / 24);

  await deleteOldBehavior(db);

  expect(db.getRows()).toMatchObject([{ id }]);
});
