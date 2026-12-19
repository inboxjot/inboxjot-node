import type { Inboxjot, PageQuery, RequestOptions } from './inboxjot';
import type { components, paths } from './schema';

export type ListWebhookDeliveriesOptions = PageQuery<
  NonNullable<paths['/v1/webhook-deliveries']['get']['parameters']['query']>
>;
export type WebhookDeliveryPage = components['schemas']['DeliveryPage'];
export type WebhookDelivery = components['schemas']['DeliveryDetail'];
export type ReplayWebhookDeliveryResponse =
  components['schemas']['ReplayResponse'];

export class WebhookDeliveries {
  constructor(private readonly client: Inboxjot) {}

  list(
    query?: ListWebhookDeliveriesOptions,
    options?: RequestOptions
  ): Promise<WebhookDeliveryPage> {
    return this.client.request('GET', '/v1/webhook-deliveries', {
      ...options,
      query,
    });
  }

  get(deliveryId: string, options?: RequestOptions): Promise<WebhookDelivery> {
    const path = `/v1/webhook-deliveries/${encodeURIComponent(deliveryId)}`;

    return this.client.request('GET', path, options);
  }

  replay(
    deliveryId: string,
    options?: RequestOptions
  ): Promise<ReplayWebhookDeliveryResponse> {
    const basePath = `/v1/webhook-deliveries/${encodeURIComponent(deliveryId)}`;

    return this.client.request('POST', `${basePath}/replay`, options);
  }
}
