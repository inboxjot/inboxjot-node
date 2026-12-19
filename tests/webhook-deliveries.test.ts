import { describe, expect, expectTypeOf, it } from 'vite-plus/test';

import type { components } from '../src';
import { createClient, json, mockFetch, readCall, readRoutes } from './fetch';

type Schemas = components['schemas'];

describe('WebhookDeliveries', () => {
  it('maps each method to its route', async () => {
    const fetch = mockFetch(...Array.from({ length: 3 }, () => json({})));
    const { webhookDeliveries } = createClient(fetch);

    await webhookDeliveries.list({
      endpoint_id: 'wh_1',
      event_type: 'email.sent',
      outcome: 'failed',
      query: 'evt_1',
      direction: 'asc',
      per_page: 10,
      before: 'cur_1',
    });
    await webhookDeliveries.get('del_1');
    await webhookDeliveries.replay('del_1', { idempotencyKey: 'key-1' });

    expect(readRoutes(fetch)).toEqual([
      'GET https://api.test/v1/webhook-deliveries?endpoint_id=wh_1&event_type=email.sent&outcome=failed&query=evt_1&direction=asc&per_page=10&before=cur_1',
      'GET https://api.test/v1/webhook-deliveries/del_1',
      'POST https://api.test/v1/webhook-deliveries/del_1/replay',
    ]);
    expect(readCall(fetch, 2).init.headers['Idempotency-Key']).toBe('key-1');
    expect(readCall(fetch, 2).init.body).toBeUndefined();
  });

  it('takes its types from the spec', () => {
    const { webhookDeliveries } = createClient(mockFetch());

    expectTypeOf(webhookDeliveries.list).returns.resolves.toEqualTypeOf<
      Schemas['DeliveryPage']
    >();
    expectTypeOf(webhookDeliveries.get).returns.resolves.toEqualTypeOf<
      Schemas['DeliveryDetail']
    >();
    expectTypeOf(webhookDeliveries.replay).returns.resolves.toEqualTypeOf<
      Schemas['ReplayResponse']
    >();
  });
});
