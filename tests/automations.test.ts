import { describe, expect, expectTypeOf, it } from 'vite-plus/test';

import type { components } from '../src';
import { createClient, json, mockFetch, readCall, readRoutes } from './fetch';

type Schemas = components['schemas'];

describe('Automations', () => {
  it('maps each method to its route', async () => {
    const fetch = mockFetch(...Array.from({ length: 3 }, () => json({})));
    const { automations } = createClient(fetch);

    await automations.list({ status: 'on', after: 'cur_1' });
    await automations.get('aut_1');
    await automations.updateStatus(
      'aut_1',
      { status: 'on' },
      { idempotencyKey: 'key-1' }
    );

    expect(readRoutes(fetch)).toEqual([
      'GET https://api.test/v1/automations?status=on&after=cur_1',
      'GET https://api.test/v1/automations/aut_1',
      'POST https://api.test/v1/automations/aut_1/status',
    ]);
    expect(readCall(fetch, 2).init.headers['Idempotency-Key']).toBe('key-1');
    expect(readCall(fetch, 2).init.body).toBe(JSON.stringify({ status: 'on' }));
  });

  it('takes its types from the spec', () => {
    const { automations } = createClient(mockFetch());

    expectTypeOf(automations.list).returns.resolves.toEqualTypeOf<
      Schemas['AutomationPage']
    >();
    expectTypeOf(automations.get).returns.resolves.toEqualTypeOf<
      Schemas['AutomationDetail']
    >();
    expectTypeOf(automations.updateStatus)
      .parameter(1)
      .toEqualTypeOf<Schemas['StatusBody']>();
    expectTypeOf(automations.updateStatus).returns.resolves.toEqualTypeOf<
      Schemas['AutomationDetail']
    >();
  });
});
