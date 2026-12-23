import type { Inboxjot, PageQuery, RequestOptions } from './inboxjot';
import type { components, paths } from './schema';

export type ListMessagesOptions = PageQuery<
  NonNullable<paths['/v1/messages']['get']['parameters']['query']>
>;
export type MessagePage = components['schemas']['InboundMessagePage'];
export type Message = components['schemas']['InboundMessageDetail'];
export type UpdateMessageOptions =
  components['schemas']['UpdateInboundMessageBody'];
export type ReplyMessageOptions =
  components['schemas']['ReplyInboundMessageBody'];
export type ReplyMessageResponse = components['schemas']['QueuedId'];
export type MessageTimeline = components['schemas']['InboundThreadTimeline'];
export type ListMessageTagsOptions = NonNullable<
  paths['/v1/messages/tags']['get']['parameters']['query']
>;
export type MessageTagList = components['schemas']['InboundTagListView'];
export type DownloadLink = {
  url: string;
};
export type ListMessageNotesOptions = PageQuery<
  NonNullable<
    paths['/v1/messages/{message_id}/notes']['get']['parameters']['query']
  >
>;
export type MessageNotePage = components['schemas']['InboundNotePage'];
export type CreateMessageNoteOptions = components['schemas']['InboundNoteBody'];
export type MessageNote = components['schemas']['InboundNote'];
export type UpdateMessageNoteOptions = components['schemas']['InboundNoteBody'];
export type DeleteMessageNoteResponse = components['schemas']['StatusOk'];

export class Messages {
  readonly notes: MessageNotes;

  constructor(private readonly client: Inboxjot) {
    this.notes = new MessageNotes(client);
  }

  list(
    query?: ListMessagesOptions,
    options?: RequestOptions
  ): Promise<MessagePage> {
    return this.client.request('GET', '/v1/messages', { ...options, query });
  }

  get(messageId: string, options?: RequestOptions): Promise<Message> {
    const path = `/v1/messages/${encodeURIComponent(messageId)}`;

    return this.client.request('GET', path, options);
  }

  update(
    messageId: string,
    body: UpdateMessageOptions,
    options?: RequestOptions
  ): Promise<Message> {
    const path = `/v1/messages/${encodeURIComponent(messageId)}`;

    return this.client.request('PATCH', path, { ...options, body });
  }

  release(messageId: string, options?: RequestOptions): Promise<Message> {
    const path = `/v1/messages/${encodeURIComponent(messageId)}/release`;

    return this.client.request('POST', path, options);
  }

  retry(messageId: string, options?: RequestOptions): Promise<Message> {
    const path = `/v1/messages/${encodeURIComponent(messageId)}/retry`;

    return this.client.request('POST', path, options);
  }

  reply(
    messageId: string,
    body: ReplyMessageOptions,
    options?: RequestOptions
  ): Promise<ReplyMessageResponse> {
    const path = `/v1/messages/${encodeURIComponent(messageId)}/reply`;

    return this.client.request('POST', path, { ...options, body });
  }

  timeline(
    messageId: string,
    options?: RequestOptions
  ): Promise<MessageTimeline> {
    const path = `/v1/messages/${encodeURIComponent(messageId)}/timeline`;

    return this.client.request('GET', path, options);
  }

  tags(
    query?: ListMessageTagsOptions,
    options?: RequestOptions
  ): Promise<MessageTagList> {
    return this.client.request('GET', '/v1/messages/tags', {
      ...options,
      query,
    });
  }

  raw(messageId: string, options?: RequestOptions): Promise<DownloadLink> {
    const path = `/v1/messages/${encodeURIComponent(messageId)}/raw`;

    return this.client.request('GET', path, { ...options, redirect: true });
  }

  attachment(
    messageId: string,
    attachmentId: string,
    options?: RequestOptions
  ): Promise<DownloadLink> {
    const messagePath = `/v1/messages/${encodeURIComponent(messageId)}`;
    const path = `${messagePath}/attachments/${encodeURIComponent(attachmentId)}`;

    return this.client.request('GET', path, { ...options, redirect: true });
  }
}

export class MessageNotes {
  constructor(private readonly client: Inboxjot) {}

  list(
    messageId: string,
    query?: ListMessageNotesOptions,
    options?: RequestOptions
  ): Promise<MessageNotePage> {
    const path = `/v1/messages/${encodeURIComponent(messageId)}/notes`;

    return this.client.request('GET', path, { ...options, query });
  }

  create(
    messageId: string,
    body: CreateMessageNoteOptions,
    options?: RequestOptions
  ): Promise<MessageNote> {
    const path = `/v1/messages/${encodeURIComponent(messageId)}/notes`;

    return this.client.request('POST', path, { ...options, body });
  }

  update(
    messageId: string,
    noteId: string,
    body: UpdateMessageNoteOptions,
    options?: RequestOptions
  ): Promise<MessageNote> {
    const notesPath = `/v1/messages/${encodeURIComponent(messageId)}/notes`;
    const path = `${notesPath}/${encodeURIComponent(noteId)}`;

    return this.client.request('PATCH', path, { ...options, body });
  }

  delete(
    messageId: string,
    noteId: string,
    options?: RequestOptions
  ): Promise<DeleteMessageNoteResponse> {
    const notesPath = `/v1/messages/${encodeURIComponent(messageId)}/notes`;
    const path = `${notesPath}/${encodeURIComponent(noteId)}`;

    return this.client.request('DELETE', path, options);
  }
}
