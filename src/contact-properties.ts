import type { Inboxjot, RequestOptions } from './inboxjot';
import type { components } from './schema';

export type ContactProperty = components['schemas']['ContactProperty'];

export class ContactProperties {
  constructor(private readonly client: Inboxjot) {}

  list(options?: RequestOptions): Promise<ContactProperty[]> {
    return this.client.request('GET', '/v1/contact-properties', options);
  }
}
