import type { Inboxjot, RequestOptions } from './inboxjot';
import type { components } from './schema';

export type Export = components['schemas']['ExportResponse'];
export type CreateExportOptions = components['schemas']['ExportInput'];

export class Exports {
  constructor(private readonly client: Inboxjot) {}

  list(options?: RequestOptions): Promise<Export[]> {
    return this.client.request('GET', '/v1/exports', options);
  }

  create(body: CreateExportOptions, options?: RequestOptions): Promise<Export> {
    return this.client.request('POST', '/v1/exports', { ...options, body });
  }

  get(exportId: string, options?: RequestOptions): Promise<Export> {
    const path = `/v1/exports/${encodeURIComponent(exportId)}`;

    return this.client.request('GET', path, options);
  }
}
