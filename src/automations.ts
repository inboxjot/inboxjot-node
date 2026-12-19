import type { Inboxjot, PageQuery, RequestOptions } from './inboxjot';
import type { components, paths } from './schema';

export type ListAutomationsOptions = PageQuery<
  NonNullable<paths['/v1/automations']['get']['parameters']['query']>
>;
export type AutomationPage = components['schemas']['AutomationPage'];
export type Automation = components['schemas']['AutomationDetail'];
export type UpdateAutomationStatusOptions = components['schemas']['StatusBody'];

export class Automations {
  constructor(private readonly client: Inboxjot) {}

  list(
    query?: ListAutomationsOptions,
    options?: RequestOptions
  ): Promise<AutomationPage> {
    return this.client.request('GET', '/v1/automations', { ...options, query });
  }

  get(automationId: string, options?: RequestOptions): Promise<Automation> {
    const path = `/v1/automations/${encodeURIComponent(automationId)}`;

    return this.client.request('GET', path, options);
  }

  updateStatus(
    automationId: string,
    body: UpdateAutomationStatusOptions,
    options?: RequestOptions
  ): Promise<Automation> {
    const path = `/v1/automations/${encodeURIComponent(automationId)}/status`;

    return this.client.request('POST', path, { ...options, body });
  }
}
