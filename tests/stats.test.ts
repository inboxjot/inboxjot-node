import { describe, expect, expectTypeOf, it } from 'vite-plus/test';

import type { components } from '../src';
import { createClient, json, mockFetch, readRoutes } from './fetch';

type Schemas = components['schemas'];

describe('Stats', () => {
  it('maps each method to its route', async () => {
    const fetch = mockFetch(...Array.from({ length: 2 }, () => json({})));
    const { stats } = createClient(fetch);

    await stats.get({ from: '2026-10-01', to: '2026-10-31' });
    await stats.get({
      from: '2026-10-01',
      to: '2026-10-31',
      tz: 'Asia/Dhaka',
      domain_ids: 'dom_1,dom_2',
      kind: 'campaign',
      source: 'api',
      compare: true,
    });

    expect(readRoutes(fetch)).toEqual([
      'GET https://api.test/v1/stats?from=2026-10-01&to=2026-10-31',
      'GET https://api.test/v1/stats?from=2026-10-01&to=2026-10-31&tz=Asia%2FDhaka&domain_ids=dom_1%2Cdom_2&kind=campaign&source=api&compare=true',
    ]);
  });

  it('takes its types from the spec', () => {
    const { stats } = createClient(mockFetch());

    expectTypeOf(stats.get).parameter(0).toHaveProperty('from').toBeString();
    expectTypeOf(stats.get).parameter(0).toHaveProperty('to').toBeString();
    expectTypeOf(stats.get).returns.resolves.toEqualTypeOf<
      Schemas['StatsReport']
    >();
  });
});
