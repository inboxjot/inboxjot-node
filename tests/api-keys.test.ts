import { describe, expect, expectTypeOf, it } from 'vite-plus/test';

import type { components } from '../src';
import { createClient, json, mockFetch, readRoutes } from './fetch';

type Schemas = components['schemas'];

describe('ApiKeys', () => {
  it('maps each method to its route', async () => {
    const fetch = mockFetch(...Array.from({ length: 2 }, () => json({})));
    const { apiKeys } = createClient(fetch);

    await apiKeys.list({ query: 'prod', per_page: 10 });
    await apiKeys.get('key_1');

    expect(readRoutes(fetch)).toEqual([
      'GET https://api.test/v1/api-keys?query=prod&per_page=10',
      'GET https://api.test/v1/api-keys/key_1',
    ]);
  });

  it('takes its types from the spec', () => {
    const { apiKeys } = createClient(mockFetch());

    expectTypeOf(apiKeys.list).returns.resolves.toEqualTypeOf<
      Schemas['KeyPage']
    >();
    expectTypeOf(apiKeys.get).returns.resolves.toEqualTypeOf<
      Schemas['ApiKeyDetail']
    >();
  });
});
