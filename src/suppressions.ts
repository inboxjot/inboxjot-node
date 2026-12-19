import type { Inboxjot, PageQuery, RequestOptions } from './inboxjot';
import type { components, paths } from './schema';

export type ListSuppressionsOptions = PageQuery<
  NonNullable<paths['/v1/suppressions']['get']['parameters']['query']>
>;
export type SuppressionPage =
  components['schemas']['CursorPage_SuppressionItem'];
export type CreateSuppressionsOptions =
  components['schemas']['AddSuppressionsBody'];
export type CreateSuppressionsResponse =
  components['schemas']['AddedSuppressions'];
export type DeleteSuppressionResponse = components['schemas']['StatusOk'];

export class Suppressions {
  constructor(private readonly client: Inboxjot) {}

  list(
    query?: ListSuppressionsOptions,
    options?: RequestOptions
  ): Promise<SuppressionPage> {
    return this.client.request('GET', '/v1/suppressions', {
      ...options,
      query,
    });
  }

  create(
    body: CreateSuppressionsOptions,
    options?: RequestOptions
  ): Promise<CreateSuppressionsResponse> {
    return this.client.request('POST', '/v1/suppressions', {
      ...options,
      body,
    });
  }

  delete(
    suppressionId: string,
    options?: RequestOptions
  ): Promise<DeleteSuppressionResponse> {
    const path = `/v1/suppressions/${encodeURIComponent(suppressionId)}`;

    return this.client.request('DELETE', path, options);
  }
}
