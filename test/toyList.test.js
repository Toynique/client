import test from 'node:test';
import assert from 'node:assert/strict';
import { loadToys, savedToys } from '../src/utils/toyList.js';

const store = () => { const m = new Map(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };

test('a failed request is tried again and the result is kept', async () => {
  const storage = store(); let calls = 0;
  const list = await loadToys(async () => { if (++calls < 3) throw new Error('offline'); return [{ _id: '1' }]; }, { storage, waits: [1, 1] });
  assert.equal(calls, 3);
  assert.deepEqual(savedToys(storage), list);
});
test('it gives up after the last retry and keeps the earlier copy', async () => {
  const storage = store(); storage.setItem('toynique-toys', '[{"_id":"old"}]');
  await assert.rejects(loadToys(async () => '<html>', { storage, waits: [1] }));
  assert.equal(savedToys(storage)[0]._id, 'old');
});
test('a damaged or blocked store is ignored', () => {
  assert.deepEqual(savedToys({ getItem: () => 'not json' }), []);
  assert.deepEqual(savedToys({ getItem: () => { throw new Error('blocked'); } }), []);
});
