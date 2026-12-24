import type { Inboxjot, PageQuery, RequestOptions } from './inboxjot';
import type { components, paths } from './schema';

export type ListBlockedPatternsOptions = PageQuery<
  NonNullable<paths['/v1/blocked-patterns']['get']['parameters']['query']>
>;
export type BlockedPatternPage =
  components['schemas']['CursorPage_BlockedPattern'];
export type CreateBlockedPatternOptions =
  components['schemas']['AddBlockedPatternBody'];
export type BlockedPattern = components['schemas']['BlockedPattern'];
export type UpdateBlockedPatternOptions =
  components['schemas']['UpdateBlockedPatternBody'];
export type DeleteBlockedPatternResponse = components['schemas']['StatusOk'];

export class BlockedPatterns {
  constructor(private readonly client: Inboxjot) {}

  list(
    query?: ListBlockedPatternsOptions,
    options?: RequestOptions
  ): Promise<BlockedPatternPage> {
    return this.client.request('GET', '/v1/blocked-patterns', {
      ...options,
      query,
    });
  }

  create(
    body: CreateBlockedPatternOptions,
    options?: RequestOptions
  ): Promise<BlockedPattern> {
    return this.client.request('POST', '/v1/blocked-patterns', {
      ...options,
      body,
    });
  }

  update(
    blockedPatternId: string,
    body: UpdateBlockedPatternOptions,
    options?: RequestOptions
  ): Promise<BlockedPattern> {
    const path = `/v1/blocked-patterns/${encodeURIComponent(blockedPatternId)}`;

    return this.client.request('PATCH', path, { ...options, body });
  }

  delete(
    blockedPatternId: string,
    options?: RequestOptions
  ): Promise<DeleteBlockedPatternResponse> {
    const path = `/v1/blocked-patterns/${encodeURIComponent(blockedPatternId)}`;

    return this.client.request('DELETE', path, options);
  }
}
