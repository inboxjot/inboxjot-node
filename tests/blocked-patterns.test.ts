import { describe, expect, expectTypeOf, it } from 'vite-plus/test';

import type { components } from '../src';
import { createClient, json, mockFetch, readCall, readRoutes } from './fetch';

type Schemas = components['schemas'];

describe('BlockedPatterns', () => {
  it('maps each method to its route', async () => {
    const fetch = mockFetch(...Array.from({ length: 4 }, () => json({})));
    const { blockedPatterns } = createClient(fetch);

    await blockedPatterns.list({
      query: 'acme',
      sort: 'pattern',
      direction: 'asc',
      per_page: 10,
    });
    await blockedPatterns.create(
      { pattern: '*@acme.dev', description: 'Competitor' },
      { idempotencyKey: 'key-1' }
    );
    await blockedPatterns.update('bpt_1', { description: null });
    await blockedPatterns.delete('bpt_1');

    expect(readRoutes(fetch)).toEqual([
      'GET https://api.test/v1/blocked-patterns?query=acme&sort=pattern&direction=asc&per_page=10',
      'POST https://api.test/v1/blocked-patterns',
      'PATCH https://api.test/v1/blocked-patterns/bpt_1',
      'DELETE https://api.test/v1/blocked-patterns/bpt_1',
    ]);
    expect(readCall(fetch, 1).init.headers['Idempotency-Key']).toBe('key-1');
    expect(readCall(fetch, 1).init.body).toBe(
      JSON.stringify({ pattern: '*@acme.dev', description: 'Competitor' })
    );
    expect(readCall(fetch, 2).init.body).toBe(
      JSON.stringify({ description: null })
    );
  });

  it('takes its types from the spec', () => {
    const { blockedPatterns } = createClient(mockFetch());

    expectTypeOf(blockedPatterns.list).returns.resolves.toEqualTypeOf<
      Schemas['CursorPage_BlockedPattern']
    >();
    expectTypeOf(blockedPatterns.create)
      .parameter(0)
      .toEqualTypeOf<Schemas['AddBlockedPatternBody']>();
    expectTypeOf(blockedPatterns.update)
      .parameter(1)
      .toEqualTypeOf<Schemas['UpdateBlockedPatternBody']>();
    expectTypeOf(blockedPatterns.update).returns.resolves.toEqualTypeOf<
      Schemas['BlockedPattern']
    >();
  });
});
