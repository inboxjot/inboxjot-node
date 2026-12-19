import type { Inboxjot, RequestOptions } from './inboxjot';
import type { components } from './schema';

export type ContactImport = components['schemas']['ContactImport'];
export type CreateContactImportUploadUrlOptions =
  components['schemas']['PresignBody'];
export type ContactImportUploadTarget = components['schemas']['UploadTarget'];
export type CreateContactImportOptions =
  components['schemas']['StartImportBody'];

export class ContactImports {
  constructor(private readonly client: Inboxjot) {}

  list(options?: RequestOptions): Promise<ContactImport[]> {
    return this.client.request('GET', '/v1/contact-imports', options);
  }

  createUploadUrl(
    body: CreateContactImportUploadUrlOptions,
    options?: RequestOptions
  ): Promise<ContactImportUploadTarget> {
    return this.client.request('POST', '/v1/contact-imports/presign', {
      ...options,
      body,
    });
  }

  create(
    body: CreateContactImportOptions,
    options?: RequestOptions
  ): Promise<ContactImport> {
    return this.client.request('POST', '/v1/contact-imports', {
      ...options,
      body,
    });
  }

  get(importId: string, options?: RequestOptions): Promise<ContactImport> {
    const path = `/v1/contact-imports/${encodeURIComponent(importId)}`;

    return this.client.request('GET', path, options);
  }
}
