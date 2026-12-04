import { describe, expect, expectTypeOf, it } from 'vite-plus/test';

import type { components } from '../src';
import { createClient, json, mockFetch, readRoutes } from './fetch';

type Schemas = components['schemas'];

describe('Inboxes', () => {
  it('maps each method to its route', async () => {
    const fetch = mockFetch(...Array.from({ length: 8 }, () => json({})));
    const { inboxes } = createClient(fetch);

    await inboxes.list({ search: 'support', after: 'cur_1' });
    await inboxes.create({
      name: 'Support',
      local_part: 'support',
      destination: 'api',
    });
    await inboxes.get('inb_1');
    await inboxes.update('inb_1', { paused: true });
    await inboxes.delete('inb_1');
    await inboxes.sendTest('inb_1');
    await inboxes.resendForwardingLink('inb_1');
    await inboxes.stats({
      from: '2026-11-01',
      to: '2026-11-30',
      tz: 'UTC',
      inbox_id: 'inb_1',
      compare: true,
    });

    expect(readRoutes(fetch)).toEqual([
      'GET https://api.test/v1/inboxes?search=support&after=cur_1',
      'POST https://api.test/v1/inboxes',
      'GET https://api.test/v1/inboxes/inb_1',
      'PATCH https://api.test/v1/inboxes/inb_1',
      'DELETE https://api.test/v1/inboxes/inb_1',
      'POST https://api.test/v1/inboxes/inb_1/test',
      'POST https://api.test/v1/inboxes/inb_1/forwarding/resend',
      'GET https://api.test/v1/inbound/stats?from=2026-11-01&to=2026-11-30&tz=UTC&inbox_id=inb_1&compare=true',
    ]);
  });

  it('takes its types from the spec', () => {
    const { inboxes } = createClient(mockFetch());

    expectTypeOf(inboxes.list).returns.resolves.toEqualTypeOf<
      Schemas['InboxPage']
    >();
    expectTypeOf(inboxes.create)
      .parameter(0)
      .toEqualTypeOf<Schemas['CreateInboxBody']>();
    expectTypeOf(inboxes.get).returns.resolves.toEqualTypeOf<
      Schemas['Inbox']
    >();
    expectTypeOf(inboxes.update)
      .parameter(1)
      .toEqualTypeOf<Schemas['UpdateInboxBody']>();
    expectTypeOf(inboxes.delete).returns.resolves.toEqualTypeOf<
      Schemas['StatusOk']
    >();
    expectTypeOf(inboxes.sendTest).returns.resolves.toEqualTypeOf<
      Schemas['StatusOk']
    >();
    expectTypeOf(inboxes.resendForwardingLink).returns.resolves.toEqualTypeOf<
      Schemas['Inbox']
    >();
    expectTypeOf(inboxes.stats).returns.resolves.toEqualTypeOf<
      Schemas['InboundStatsReport']
    >();
  });
});
