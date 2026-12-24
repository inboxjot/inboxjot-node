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

  it('creates, updates and deletes an automation', async () => {
    const fetch = mockFetch(json({}), json({}), json({ status: 'ok' }));
    const { automations } = createClient(fetch);
    const steps = {
      s1: {
        id: 's1',
        type: 'wait' as const,
        amount: 2,
        unit: 'days' as const,
        next: null,
      },
    };
    const automation = {
      name: 'Welcome',
      trigger: { type: 'event' as const, event: 'user.created' },
      steps,
      first_step_id: 's1',
    };

    await automations.create(automation, { idempotencyKey: 'key-1' });
    await automations.update(
      'aut_1',
      { steps, exit: null, exit_waiting_contacts: true },
      { ifMatch: '"v1"' }
    );
    await automations.delete('aut_1');

    expect(readRoutes(fetch)).toEqual([
      'POST https://api.test/v1/automations',
      'PATCH https://api.test/v1/automations/aut_1',
      'DELETE https://api.test/v1/automations/aut_1',
    ]);
    expect(readCall(fetch, 0).init.body).toBe(JSON.stringify(automation));
    expect(readCall(fetch, 0).init.headers['Idempotency-Key']).toBe('key-1');
    expect(readCall(fetch, 1).init.body).toBe(
      JSON.stringify({ steps, exit: null, exit_waiting_contacts: true })
    );
    expect(new Headers(readCall(fetch, 1).init.headers).get('If-Match')).toBe(
      '"v1"'
    );
  });

  it('takes its types from the spec', () => {
    const { automations } = createClient(mockFetch());

    expectTypeOf(automations.list).returns.resolves.toEqualTypeOf<
      Schemas['AutomationPage']
    >();
    expectTypeOf(automations.get).returns.resolves.toEqualTypeOf<
      Schemas['AutomationDetail']
    >();
    expectTypeOf(automations.create)
      .parameter(0)
      .toEqualTypeOf<Schemas['NewAutomationInput']>();
    expectTypeOf(automations.update)
      .parameter(1)
      .toEqualTypeOf<Schemas['AutomationInput']>();
    expectTypeOf(automations.updateStatus)
      .parameter(1)
      .toEqualTypeOf<Schemas['StatusBody']>();
    expectTypeOf(automations.updateStatus).returns.resolves.toEqualTypeOf<
      Schemas['AutomationDetail']
    >();
  });
});
