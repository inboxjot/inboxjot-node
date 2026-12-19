import { describe, expect, expectTypeOf, it } from 'vite-plus/test';

import type { components } from '../src';
import { createClient, json, mockFetch, readRoutes } from './fetch';

type Schemas = components['schemas'];

describe('ContactProperties', () => {
  it('maps each method to its route', async () => {
    const fetch = mockFetch(json([]));
    const { contactProperties } = createClient(fetch);

    await contactProperties.list();

    expect(readRoutes(fetch)).toEqual([
      'GET https://api.test/v1/contact-properties',
    ]);
  });

  it('takes its types from the spec', () => {
    const { contactProperties } = createClient(mockFetch());

    expectTypeOf(contactProperties.list).returns.resolves.toEqualTypeOf<
      Schemas['ContactProperty'][]
    >();
  });
});
