import type { Inboxjot, PageQuery, RequestOptions } from './inboxjot';
import type { components, paths } from './schema';

export type ListThreadsOptions = PageQuery<
  NonNullable<paths['/v1/threads']['get']['parameters']['query']>
>;
export type ThreadPage = components['schemas']['InboundThreadPage'];
export type Thread = components['schemas']['InboundThreadDetail'];

export class Threads {
  constructor(private readonly client: Inboxjot) {}

  list(
    query?: ListThreadsOptions,
    options?: RequestOptions
  ): Promise<ThreadPage> {
    return this.client.request('GET', '/v1/threads', { ...options, query });
  }

  get(threadId: string, options?: RequestOptions): Promise<Thread> {
    const path = `/v1/threads/${encodeURIComponent(threadId)}`;

    return this.client.request('GET', path, options);
  }
}
