import type { Inboxjot, PageQuery, RequestOptions } from './inboxjot';
import type { components, paths } from './schema';

export type ListLogsOptions = PageQuery<
  NonNullable<paths['/v1/logs']['get']['parameters']['query']>
>;
export type LogPage = components['schemas']['LogPage'];
export type Log = components['schemas']['NamedRequestView_ApiRequestDetail'];

export class Logs {
  constructor(private readonly client: Inboxjot) {}

  list(query?: ListLogsOptions, options?: RequestOptions): Promise<LogPage> {
    return this.client.request('GET', '/v1/logs', { ...options, query });
  }

  get(requestId: string, options?: RequestOptions): Promise<Log> {
    const path = `/v1/logs/${encodeURIComponent(requestId)}`;

    return this.client.request('GET', path, options);
  }
}
