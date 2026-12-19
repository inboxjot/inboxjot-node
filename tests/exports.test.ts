import { describe, expect, expectTypeOf, it } from 'vite-plus/test';

import type { components } from '../src';
import { createClient, json, mockFetch, readCall, readRoutes } from './fetch';

type Schemas = components['schemas'];

describe('Exports', () => {
  it('maps each method to its route', async () => {
    const fetch = mockFetch(...Array.from({ length: 3 }, () => json({})));
    const inboxjot = createClient(fetch);

    await inboxjot.exports.list();
    await inboxjot.exports.create(
      { kind: 'contacts', filters: {} },
      { idempotencyKey: 'key-1' }
    );
    await inboxjot.exports.get('exp_1');

    expect(readRoutes(fetch)).toEqual([
      'GET https://api.test/v1/exports',
      'POST https://api.test/v1/exports',
      'GET https://api.test/v1/exports/exp_1',
    ]);
    expect(readCall(fetch, 1).init.headers['Idempotency-Key']).toBe('key-1');
    expect(readCall(fetch, 1).init.body).toBe(
      JSON.stringify({ kind: 'contacts', filters: {} })
    );
  });

  it('takes its types from the spec', () => {
    const inboxjot = createClient(mockFetch());

    expectTypeOf(inboxjot.exports.list).returns.resolves.toEqualTypeOf<
      Schemas['ExportResponse'][]
    >();
    expectTypeOf(inboxjot.exports.create)
      .parameter(0)
      .toEqualTypeOf<Schemas['ExportInput']>();
    expectTypeOf(inboxjot.exports.create).returns.resolves.toEqualTypeOf<
      Schemas['ExportResponse']
    >();
    expectTypeOf(inboxjot.exports.get).returns.resolves.toEqualTypeOf<
      Schemas['ExportResponse']
    >();
  });
});
