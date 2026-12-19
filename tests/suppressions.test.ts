import { describe, expect, expectTypeOf, it } from 'vite-plus/test';

import type { components } from '../src';
import { createClient, json, mockFetch, readCall, readRoutes } from './fetch';

type Schemas = components['schemas'];

describe('Suppressions', () => {
  it('maps each method to its route', async () => {
    const fetch = mockFetch(...Array.from({ length: 3 }, () => json({})));
    const { suppressions } = createClient(fetch);

    await suppressions.list({
      reason: 'bounce',
      query: 'acme',
      sort: 'created_at',
      direction: 'desc',
      per_page: 10,
    });
    await suppressions.create(
      { emails: ['ada@acme.dev'] },
      { idempotencyKey: 'key-1' }
    );
    await suppressions.delete('sup_1', { idempotencyKey: 'key-2' });

    expect(readRoutes(fetch)).toEqual([
      'GET https://api.test/v1/suppressions?reason=bounce&query=acme&sort=created_at&direction=desc&per_page=10',
      'POST https://api.test/v1/suppressions',
      'DELETE https://api.test/v1/suppressions/sup_1',
    ]);
    expect(readCall(fetch, 1).init.headers['Idempotency-Key']).toBe('key-1');
    expect(readCall(fetch, 1).init.body).toBe(
      JSON.stringify({ emails: ['ada@acme.dev'] })
    );
    expect(readCall(fetch, 2).init.headers['Idempotency-Key']).toBe('key-2');
  });

  it('takes its types from the spec', () => {
    const { suppressions } = createClient(mockFetch());

    expectTypeOf(suppressions.list).returns.resolves.toEqualTypeOf<
      Schemas['CursorPage_SuppressionItem']
    >();
    expectTypeOf(suppressions.create)
      .parameter(0)
      .toEqualTypeOf<Schemas['AddSuppressionsBody']>();
    expectTypeOf(suppressions.create).returns.resolves.toEqualTypeOf<
      Schemas['AddedSuppressions']
    >();
    expectTypeOf(suppressions.delete).returns.resolves.toEqualTypeOf<
      Schemas['StatusOk']
    >();
  });
});
