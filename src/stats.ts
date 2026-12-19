import type { Inboxjot, RequestOptions } from './inboxjot';
import type { components, paths } from './schema';

export type GetStatsOptions = paths['/v1/stats']['get']['parameters']['query'];
export type StatsReport = components['schemas']['StatsReport'];

export class Stats {
  constructor(private readonly client: Inboxjot) {}

  get(query: GetStatsOptions, options?: RequestOptions): Promise<StatsReport> {
    return this.client.request('GET', '/v1/stats', { ...options, query });
  }
}
