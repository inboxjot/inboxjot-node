import type { Inboxjot, PageQuery, RequestOptions } from './inboxjot';
import type { components, paths } from './schema';

export type ListApiKeysOptions = PageQuery<
  NonNullable<paths['/v1/api-keys']['get']['parameters']['query']>
>;
export type ApiKeyPage = components['schemas']['KeyPage'];
export type CreateApiKeyOptions = components['schemas']['CreateKeyBody'];
export type CreateApiKeyResponse = components['schemas']['ApiKey'];
export type ApiKey = components['schemas']['ApiKeyDetail'];
export type RollApiKeyOptions = components['schemas']['RollKeyBody'];
export type RollApiKeyResponse = components['schemas']['RolledApiKey'];
export type DeleteApiKeyResponse = components['schemas']['StatusOk'];

export class ApiKeys {
  constructor(private readonly client: Inboxjot) {}

  list(
    query?: ListApiKeysOptions,
    options?: RequestOptions
  ): Promise<ApiKeyPage> {
    return this.client.request('GET', '/v1/api-keys', { ...options, query });
  }

  create(
    body: CreateApiKeyOptions,
    options?: Omit<RequestOptions, 'idempotencyKey'>
  ): Promise<CreateApiKeyResponse> {
    return this.client.request('POST', '/v1/api-keys', { ...options, body });
  }

  get(keyId: string, options?: RequestOptions): Promise<ApiKey> {
    const path = `/v1/api-keys/${encodeURIComponent(keyId)}`;

    return this.client.request('GET', path, options);
  }

  roll(
    keyId: string,
    body: RollApiKeyOptions = {},
    options?: Omit<RequestOptions, 'idempotencyKey'>
  ): Promise<RollApiKeyResponse> {
    const path = `/v1/api-keys/${encodeURIComponent(keyId)}/roll`;

    return this.client.request('POST', path, { ...options, body });
  }

  delete(
    keyId: string,
    options?: RequestOptions
  ): Promise<DeleteApiKeyResponse> {
    const path = `/v1/api-keys/${encodeURIComponent(keyId)}`;

    return this.client.request('DELETE', path, options);
  }
}
