import { describe, expect, expectTypeOf, it } from 'vite-plus/test';

import type { components } from '../src';
import { createClient, json, mockFetch, readRoutes } from './fetch';

type Schemas = components['schemas'];

describe('Logs', () => {
  it('maps each method to its route', async () => {
    const fetch = mockFetch(...Array.from({ length: 2 }, () => json({})));
    const { logs } = createClient(fetch);

    await logs.list({
      outcome: 'failed',
      api_key_id: 'key_1',
      query: '/v1/emails',
      direction: 'asc',
      per_page: 10,
      after: 'cur_1',
    });
    await logs.get('req_1');

    expect(readRoutes(fetch)).toEqual([
      'GET https://api.test/v1/logs?outcome=failed&api_key_id=key_1&query=%2Fv1%2Femails&direction=asc&per_page=10&after=cur_1',
      'GET https://api.test/v1/logs/req_1',
    ]);
  });

  it('takes its types from the spec', () => {
    const { logs } = createClient(mockFetch());

    expectTypeOf(logs.list).returns.resolves.toEqualTypeOf<
      Schemas['LogPage']
    >();
    expectTypeOf(logs.get).returns.resolves.toEqualTypeOf<
      Schemas['NamedRequestView_ApiRequestDetail']
    >();
  });
});
