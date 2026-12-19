import type { Inboxjot, PageQuery, RequestOptions } from './inboxjot';
import type { components, paths } from './schema';

export type ListApiKeysOptions = PageQuery<
  NonNullable<paths['/v1/api-keys']['get']['parameters']['query']>
>;
export type ApiKeyPage = components['schemas']['KeyPage'];
export type ApiKey = components['schemas']['ApiKeyDetail'];

export class ApiKeys {
  constructor(private readonly client: Inboxjot) {}

  list(
    query?: ListApiKeysOptions,
    options?: RequestOptions
  ): Promise<ApiKeyPage> {
    return this.client.request('GET', '/v1/api-keys', { ...options, query });
  }

  get(keyId: string, options?: RequestOptions): Promise<ApiKey> {
    const path = `/v1/api-keys/${encodeURIComponent(keyId)}`;

    return this.client.request('GET', path, options);
  }
}
