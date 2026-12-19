import { describe, expect, expectTypeOf, it } from 'vite-plus/test';

import type { components } from '../src';
import { createClient, json, mockFetch, readRoutes } from './fetch';

type Schemas = components['schemas'];

describe('Threads', () => {
  it('maps each method to its route', async () => {
    const fetch = mockFetch(...Array.from({ length: 2 }, () => json({})));
    const { threads } = createClient(fetch);

    await threads.list({ inbox_id: 'inb_1', after: 'cur_1' });
    await threads.get('thr_1');

    expect(readRoutes(fetch)).toEqual([
      'GET https://api.test/v1/threads?inbox_id=inb_1&after=cur_1',
      'GET https://api.test/v1/threads/thr_1',
    ]);
  });

  it('takes its types from the spec', () => {
    const { threads } = createClient(mockFetch());

    expectTypeOf(threads.list).returns.resolves.toEqualTypeOf<
      Schemas['InboundThreadPage']
    >();
    expectTypeOf(threads.get).returns.resolves.toEqualTypeOf<
      Schemas['InboundThreadDetail']
    >();
  });
});
