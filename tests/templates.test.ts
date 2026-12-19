import { describe, expect, expectTypeOf, it } from 'vite-plus/test';

import type { components } from '../src';
import {
  apiError,
  createClient,
  json,
  mockFetch,
  readCall,
  readRoutes,
} from './fetch';

type Schemas = components['schemas'];

describe('Templates', () => {
  it('maps each method to its route', async () => {
    const fetch = mockFetch(...Array.from({ length: 11 }, () => json({})));
    const { templates } = createClient(fetch);

    await templates.list({ query: 'welcome' });
    await templates.create({ name: 'Welcome' });
    await templates.get('tpl_1');
    await templates.update('tpl_1', { subject: 'Hi' });
    await templates.delete('tpl_1');
    await templates.publish('tpl_1');
    await templates.listVersions('tpl_1');
    await templates.createVersion('tpl_1', { name: 'v1' });
    await templates.getVersion('tpl_1', 'ver_1');
    await templates.updateVersion('tpl_1', 'ver_1', { name: 'v2' });
    await templates.restoreVersion('tpl_1', 'ver_1');

    expect(readRoutes(fetch)).toEqual([
      'GET https://api.test/v1/templates?query=welcome',
      'POST https://api.test/v1/templates',
      'GET https://api.test/v1/templates/tpl_1',
      'PATCH https://api.test/v1/templates/tpl_1',
      'DELETE https://api.test/v1/templates/tpl_1',
      'POST https://api.test/v1/templates/tpl_1/publish',
      'GET https://api.test/v1/templates/tpl_1/versions',
      'POST https://api.test/v1/templates/tpl_1/versions',
      'GET https://api.test/v1/templates/tpl_1/versions/ver_1',
      'PATCH https://api.test/v1/templates/tpl_1/versions/ver_1',
      'POST https://api.test/v1/templates/tpl_1/versions/ver_1/restore',
    ]);
  });

  it('sends an alias, clears it with null and takes it in place of the id', async () => {
    const fetch = mockFetch(json({}), json({}));
    const { templates } = createClient(fetch);

    await templates.create({ name: 'Welcome', alias: 'welcome_email-v1.2' });
    await templates.update('welcome_email-v1.2', { alias: null });

    const created = readCall(fetch);
    expect(JSON.parse(created.init.body as string)).toEqual({
      name: 'Welcome',
      alias: 'welcome_email-v1.2',
    });
    const updated = readCall(fetch, 1);
    expect(updated.url).toBe(
      'https://api.test/v1/templates/welcome_email-v1.2'
    );
    expect(JSON.parse(updated.init.body as string)).toEqual({ alias: null });
  });

  it('sends If-Match and does not retry a stale update', async () => {
    const fetch = mockFetch(apiError(412, 'precondition_failed'));
    const { templates } = createClient(fetch);

    const error = await templates
      .update(
        'tpl_1',
        { subject: 'Hi' },
        { ifMatch: '"v1"', idempotencyKey: 'k1' }
      )
      .catch((error: unknown) => error);

    expect(error).toMatchObject({ name: 'precondition_failed', status: 412 });
    expect(fetch).toHaveBeenCalledTimes(1);
    const { init } = readCall(fetch);
    expect(new Headers(init.headers).get('If-Match')).toBe('"v1"');
    expect(JSON.parse(init.body as string)).toEqual({ subject: 'Hi' });
  });

  it('takes its types from the spec', () => {
    const { templates } = createClient(mockFetch());

    expectTypeOf(templates.list).returns.resolves.toEqualTypeOf<
      Schemas['PublicTemplatePage']
    >();
    expectTypeOf(templates.create)
      .parameter(0)
      .toEqualTypeOf<Schemas['CreateApiTemplateBody']>();
    expectTypeOf(templates.update)
      .parameter(1)
      .toEqualTypeOf<Schemas['ApiTemplateBody']>();
    expectTypeOf(templates.publish).returns.resolves.toEqualTypeOf<
      Schemas['PublicTemplate']
    >();
    expectTypeOf(templates.createVersion)
      .parameter(1)
      .toEqualTypeOf<Schemas['SaveVersionBody']>();
    expectTypeOf(templates.restoreVersion).returns.resolves.toEqualTypeOf<
      Schemas['PublicTemplate']
    >();
  });
});
