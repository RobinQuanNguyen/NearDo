import test from 'node:test';
import assert from 'node:assert/strict';
import { searchLocations } from './locationSearch.js';

test('search request, normalized results, and safe failures', async (t) => {
  const originalFetch = globalThis.fetch;
  t.after(() => { globalThis.fetch = originalFetch; });
  let calls = 0;
  globalThis.fetch = async (url, options) => {
    calls++;
    const parsed = new URL(url);
    assert.equal(parsed.searchParams.get('text'), 'Helsinki & center');
    assert.equal(parsed.searchParams.get('limit'), '5');
    assert.ok(options.signal);
    return { ok: true, json: async () => ({ results: [
      { formatted: 'Example address', lat: 60, lon: 25 },
      { name: 'Invalid', lat: null, lon: 25 },
      ...Array.from({ length: 6 }, () => ({ name: 'Example place', lat: 0, lon: 0 })),
    ] }) };
  };
  assert.deepEqual(await searchLocations(' a b ', { apiKey: 'test' }), []);
  assert.equal(calls, 0);
  await assert.rejects(searchLocations('Helsinki', { apiKey: '' }), /not configured/);
  assert.equal(calls, 0);
  const result = await searchLocations(' Helsinki & center ', {
    apiKey: 'test', signal: new AbortController().signal,
  });
  assert.equal(result.length, 5);
  assert.deepEqual(result[0], { name: 'Example address', latitude: 60, longitude: 25 });
  for (const [status, message] of [[401, /access was denied/], [403, /access was denied/],
    [429, /limit reached/], [500, /unavailable/]]) {
    globalThis.fetch = async () => ({ ok: false, status });
    await assert.rejects(searchLocations('Helsinki', { apiKey: 'test' }), message);
  }
  globalThis.fetch = async () => { throw new TypeError('Network failure'); };
  await assert.rejects(searchLocations('Helsinki', { apiKey: 'test' }), /could not connect/);
  globalThis.fetch = async () => { throw new DOMException('Cancelled', 'AbortError'); };
  await assert.rejects(searchLocations('Helsinki', { apiKey: 'test' }), { name: 'AbortError' });
  globalThis.fetch = async () => ({ ok: true, json: async () => ({ results: [] }) });
  assert.deepEqual(await searchLocations('Helsinki', { apiKey: 'test' }), []);
  globalThis.fetch = async () => ({ ok: true, json: async () => ({}) });
  await assert.rejects(searchLocations('Helsinki', { apiKey: 'test' }), /unexpected response/);
});
