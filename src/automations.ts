import type { Inboxjot, PageQuery, RequestOptions } from './inboxjot';
import type { components, paths } from './schema';

export type ListAutomationsOptions = PageQuery<
  NonNullable<paths['/v1/automations']['get']['parameters']['query']>
>;
export type AutomationPage = components['schemas']['AutomationPage'];
export type Automation = components['schemas']['AutomationDetail'];
export type CreateAutomationOptions =
  components['schemas']['NewAutomationInput'];
export type UpdateAutomationOptions = components['schemas']['AutomationInput'];
export type UpdateAutomationRequestOptions = RequestOptions & {
  /** The `etag` of the automation you read. A newer version fails with `412 precondition_failed`. */
  ifMatch?: string;
};
export type DeleteAutomationResponse = components['schemas']['StatusOk'];
export type UpdateAutomationStatusOptions = components['schemas']['StatusBody'];

export class Automations {
  constructor(private readonly client: Inboxjot) {}

  list(
    query?: ListAutomationsOptions,
    options?: RequestOptions
  ): Promise<AutomationPage> {
    return this.client.request('GET', '/v1/automations', { ...options, query });
  }

  create(
    body: CreateAutomationOptions,
    options?: RequestOptions
  ): Promise<Automation> {
    return this.client.request('POST', '/v1/automations', { ...options, body });
  }

  get(automationId: string, options?: RequestOptions): Promise<Automation> {
    const path = `/v1/automations/${encodeURIComponent(automationId)}`;

    return this.client.request('GET', path, options);
  }

  update(
    automationId: string,
    body: UpdateAutomationOptions,
    options?: UpdateAutomationRequestOptions
  ): Promise<Automation> {
    const path = `/v1/automations/${encodeURIComponent(automationId)}`;

    return this.client.request('PATCH', path, { ...options, body });
  }

  delete(
    automationId: string,
    options?: RequestOptions
  ): Promise<DeleteAutomationResponse> {
    const path = `/v1/automations/${encodeURIComponent(automationId)}`;

    return this.client.request('DELETE', path, options);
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
