import type { Inboxjot, PageQuery, RequestOptions } from './inboxjot';
import type { components, paths } from './schema';

export type ListInboxesOptions = PageQuery<
  NonNullable<paths['/v1/inboxes']['get']['parameters']['query']>
>;
export type InboxPage = components['schemas']['InboxPage'];
export type CreateInboxOptions = components['schemas']['CreateInboxBody'];
export type Inbox = components['schemas']['Inbox'];
export type UpdateInboxOptions = components['schemas']['UpdateInboxBody'];
export type DeleteInboxResponse = components['schemas']['StatusOk'];
export type SendInboxTestResponse = components['schemas']['StatusOk'];
export type InboundStatsOptions =
  paths['/v1/inbound/stats']['get']['parameters']['query'];
export type InboundStats = components['schemas']['InboundStatsReport'];

export class Inboxes {
  constructor(private readonly client: Inboxjot) {}

  list(
    query?: ListInboxesOptions,
    options?: RequestOptions
  ): Promise<InboxPage> {
    return this.client.request('GET', '/v1/inboxes', { ...options, query });
  }

  create(body: CreateInboxOptions, options?: RequestOptions): Promise<Inbox> {
    return this.client.request('POST', '/v1/inboxes', { ...options, body });
  }

  get(inboxId: string, options?: RequestOptions): Promise<Inbox> {
    const path = `/v1/inboxes/${encodeURIComponent(inboxId)}`;

    return this.client.request('GET', path, options);
  }

  update(
    inboxId: string,
    body: UpdateInboxOptions,
    options?: RequestOptions
  ): Promise<Inbox> {
    const path = `/v1/inboxes/${encodeURIComponent(inboxId)}`;

    return this.client.request('PATCH', path, { ...options, body });
  }

  delete(
    inboxId: string,
    options?: RequestOptions
  ): Promise<DeleteInboxResponse> {
    const path = `/v1/inboxes/${encodeURIComponent(inboxId)}`;

    return this.client.request('DELETE', path, options);
  }

  sendTest(
    inboxId: string,
    options?: RequestOptions
  ): Promise<SendInboxTestResponse> {
    const path = `/v1/inboxes/${encodeURIComponent(inboxId)}/test`;

    return this.client.request('POST', path, options);
  }

  resendForwardingLink(
    inboxId: string,
    options?: RequestOptions
  ): Promise<Inbox> {
    const inboxPath = `/v1/inboxes/${encodeURIComponent(inboxId)}`;
    const path = `${inboxPath}/forwarding/resend`;

    return this.client.request('POST', path, options);
  }

  stats(
    query: InboundStatsOptions,
    options?: RequestOptions
  ): Promise<InboundStats> {
    return this.client.request('GET', '/v1/inbound/stats', {
      ...options,
      query,
    });
  }
}
