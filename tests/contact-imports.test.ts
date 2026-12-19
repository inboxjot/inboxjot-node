import { describe, expect, expectTypeOf, it } from 'vite-plus/test';

import type { components } from '../src';
import { createClient, json, mockFetch, readCall, readRoutes } from './fetch';

type Schemas = components['schemas'];

describe('ContactImports', () => {
  it('maps each method to its route', async () => {
    const fetch = mockFetch(...Array.from({ length: 4 }, () => json({})));
    const { contactImports } = createClient(fetch);
    const contactImport = {
      file_key: 'contact-imports/ws_a/1',
      file_name: 'contacts.csv',
      total_rows: 2,
      mapping: { Email: 'email', Notes: null },
    };

    await contactImports.list();
    await contactImports.createUploadUrl(
      { content_type: 'text/csv', size: 120 },
      { idempotencyKey: 'key-1' }
    );
    await contactImports.create(contactImport, { idempotencyKey: 'key-2' });
    await contactImports.get('imp_1');

    expect(readRoutes(fetch)).toEqual([
      'GET https://api.test/v1/contact-imports',
      'POST https://api.test/v1/contact-imports/presign',
      'POST https://api.test/v1/contact-imports',
      'GET https://api.test/v1/contact-imports/imp_1',
    ]);
    expect(readCall(fetch, 1).init.headers['Idempotency-Key']).toBe('key-1');
    expect(readCall(fetch, 1).init.body).toBe(
      JSON.stringify({ content_type: 'text/csv', size: 120 })
    );
    expect(readCall(fetch, 2).init.headers['Idempotency-Key']).toBe('key-2');
    expect(readCall(fetch, 2).init.body).toBe(JSON.stringify(contactImport));
  });

  it('takes its types from the spec', () => {
    const { contactImports } = createClient(mockFetch());

    expectTypeOf(contactImports.list).returns.resolves.toEqualTypeOf<
      Schemas['ContactImport'][]
    >();
    expectTypeOf(contactImports.createUploadUrl)
      .parameter(0)
      .toEqualTypeOf<Schemas['PresignBody']>();
    expectTypeOf(contactImports.createUploadUrl).returns.resolves.toEqualTypeOf<
      Schemas['UploadTarget']
    >();
    expectTypeOf(contactImports.create)
      .parameter(0)
      .toEqualTypeOf<Schemas['StartImportBody']>();
    expectTypeOf(contactImports.create).returns.resolves.toEqualTypeOf<
      Schemas['ContactImport']
    >();
    expectTypeOf(contactImports.get).returns.resolves.toEqualTypeOf<
      Schemas['ContactImport']
    >();
  });
});
