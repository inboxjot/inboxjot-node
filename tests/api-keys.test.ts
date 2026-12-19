import { describe, expect, expectTypeOf, it } from 'vite-plus/test';

import type { components, RequestOptions } from '../src';
import { createClient, json, mockFetch, readCall, readRoutes } from './fetch';

type Schemas = components['schemas'];

describe('ApiKeys', () => {
  it('maps each method to its route', async () => {
    const fetch = mockFetch(...Array.from({ length: 5 }, () => json({})));
    const { apiKeys } = createClient(fetch);

    await apiKeys.list({ query: 'prod', per_page: 10 });
    await apiKeys.create({ name: 'Production', permission: 'sending' });
    await apiKeys.get('key_1');
    await apiKeys.roll('key_1', { old_key_expires_in: '1h' });
    await apiKeys.delete('key_1', { idempotencyKey: 'key-1' });

    expect(readRoutes(fetch)).toEqual([
      'GET https://api.test/v1/api-keys?query=prod&per_page=10',
      'POST https://api.test/v1/api-keys',
      'GET https://api.test/v1/api-keys/key_1',
      'POST https://api.test/v1/api-keys/key_1/roll',
      'DELETE https://api.test/v1/api-keys/key_1',
    ]);
    expect(readCall(fetch, 1).init.body).toBe(
      JSON.stringify({ name: 'Production', permission: 'sending' })
    );
    expect(readCall(fetch, 3).init.body).toBe(
      JSON.stringify({ old_key_expires_in: '1h' })
    );
    expect(readCall(fetch, 4).init.headers['Idempotency-Key']).toBe('key-1');
  });

  it('takes its types from the spec', () => {
    const { apiKeys } = createClient(mockFetch());

    expectTypeOf(apiKeys.list).returns.resolves.toEqualTypeOf<
      Schemas['KeyPage']
    >();
    expectTypeOf(apiKeys.create)
      .parameter(0)
      .toEqualTypeOf<Schemas['CreateKeyBody']>();
    expectTypeOf(apiKeys.create)
      .parameter(1)
      .toEqualTypeOf<Omit<RequestOptions, 'idempotencyKey'> | undefined>();
    expectTypeOf(apiKeys.create).returns.resolves.toEqualTypeOf<
      Schemas['ApiKey']
    >();
    expectTypeOf(apiKeys.get).returns.resolves.toEqualTypeOf<
      Schemas['ApiKeyDetail']
    >();
    expectTypeOf(apiKeys.roll)
      .parameter(1)
      .toEqualTypeOf<Schemas['RollKeyBody'] | undefined>();
    expectTypeOf(apiKeys.roll)
      .parameter(2)
      .toEqualTypeOf<Omit<RequestOptions, 'idempotencyKey'> | undefined>();
    expectTypeOf(apiKeys.roll).returns.resolves.toEqualTypeOf<
      Schemas['RolledApiKey']
    >();
    expectTypeOf(apiKeys.delete).returns.resolves.toEqualTypeOf<
      Schemas['StatusOk']
    >();
  });

  it('sends an empty body when a roll has no options', async () => {
    const fetch = mockFetch(json({}));
    const { apiKeys } = createClient(fetch);

    await apiKeys.roll('key_1');

    expect(readCall(fetch, 0).init.body).toBe('{}');
  });
});
