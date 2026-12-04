import { describe, expect, expectTypeOf, it } from 'vite-plus/test';

import { InboxjotError } from '../src';
import type { components } from '../src';
import {
  apiError,
  createClient,
  json,
  mockFetch,
  readCall,
  readRoutes,
} from './fetch';

type Schemas = components['schemas'];

function redirect(location: string) {
  return new Response(null, { status: 302, headers: { Location: location } });
}

describe('Messages', () => {
  it('maps each method to its route', async () => {
    const fetch = mockFetch(
      ...Array.from({ length: 7 }, () => json({})),
      redirect('https://files.test/raw'),
      redirect('https://files.test/att'),
      ...Array.from({ length: 4 }, () => json({}))
    );
    const { messages } = createClient(fetch);

    await messages.list({ status: 'held,failed', inbox_id: 'inb_1' });
    await messages.get('msg_1');
    await messages.update('msg_1', { add_tags: ['billing'] });
    await messages.release('msg_1');
    await messages.reply('msg_1', { from: 'hi@acme.dev', text: 'Thanks' });
    await messages.timeline('msg_1');
    await messages.tags({ search: 'bil' });
    await messages.raw('msg_1');
    await messages.attachment('msg_1', 'att 1');
    await messages.notes.list('msg_1', { after: 'cur_1' });
    await messages.notes.create('msg_1', { body: 'Refund approved' });
    await messages.notes.update('msg_1', 'note_1', { body: 'Refunded' });
    await messages.notes.delete('msg_1', 'note_1');

    expect(readRoutes(fetch)).toEqual([
      'GET https://api.test/v1/messages?status=held%2Cfailed&inbox_id=inb_1',
      'GET https://api.test/v1/messages/msg_1',
      'PATCH https://api.test/v1/messages/msg_1',
      'POST https://api.test/v1/messages/msg_1/release',
      'POST https://api.test/v1/messages/msg_1/reply',
      'GET https://api.test/v1/messages/msg_1/timeline',
      'GET https://api.test/v1/messages/tags?search=bil',
      'GET https://api.test/v1/messages/msg_1/raw',
      'GET https://api.test/v1/messages/msg_1/attachments/att%201',
      'GET https://api.test/v1/messages/msg_1/notes?after=cur_1',
      'POST https://api.test/v1/messages/msg_1/notes',
      'PATCH https://api.test/v1/messages/msg_1/notes/note_1',
      'DELETE https://api.test/v1/messages/msg_1/notes/note_1',
    ]);
  });

  it('returns the download link instead of following the redirect', async () => {
    const fetch = mockFetch(
      redirect('https://files.test/raw.eml'),
      redirect('https://files.test/photo.jpg')
    );
    const { messages } = createClient(fetch);

    await expect(messages.raw('msg_1')).resolves.toEqual({
      url: 'https://files.test/raw.eml',
    });
    await expect(messages.attachment('msg_1', 'att_1')).resolves.toEqual({
      url: 'https://files.test/photo.jpg',
    });
    expect(readCall(fetch, 0).init.redirect).toBe('manual');
    expect(readCall(fetch, 1).init.redirect).toBe('manual');
  });

  it('follows redirects on other requests', async () => {
    const fetch = mockFetch(json({}));

    await createClient(fetch).messages.get('msg_1');

    expect(readCall(fetch).init.redirect).toBeUndefined();
  });

  it('throws the API error of a blocked attachment', async () => {
    const fetch = mockFetch(apiError(403, 'forbidden'));
    const request = createClient(fetch).messages.attachment('msg_1', 'att_1');

    await expect(request).rejects.toBeInstanceOf(InboxjotError);
    await expect(request).rejects.toMatchObject({ status: 403 });
  });

  it('takes its types from the spec', () => {
    const { messages } = createClient(mockFetch());

    expectTypeOf(messages.list).returns.resolves.toEqualTypeOf<
      Schemas['InboundMessagePage']
    >();
    expectTypeOf(messages.get).returns.resolves.toEqualTypeOf<
      Schemas['InboundMessageDetail']
    >();
    expectTypeOf(messages.update)
      .parameter(1)
      .toEqualTypeOf<Schemas['UpdateInboundMessageBody']>();
    expectTypeOf(messages.reply)
      .parameter(1)
      .toEqualTypeOf<Schemas['ReplyInboundMessageBody']>();
    expectTypeOf(messages.reply).returns.resolves.toEqualTypeOf<
      Schemas['QueuedId']
    >();
    expectTypeOf(messages.timeline).returns.resolves.toEqualTypeOf<
      Schemas['InboundThreadTimeline']
    >();
    expectTypeOf(messages.tags).returns.resolves.toEqualTypeOf<
      Schemas['InboundTagListView']
    >();
    expectTypeOf(messages.raw).returns.resolves.toEqualTypeOf<{
      url: string;
    }>();
    expectTypeOf(messages.notes.list).returns.resolves.toEqualTypeOf<
      Schemas['InboundNotePage']
    >();
    expectTypeOf(messages.notes.create)
      .parameter(1)
      .toEqualTypeOf<Schemas['InboundNoteBody']>();
    expectTypeOf(messages.notes.update).returns.resolves.toEqualTypeOf<
      Schemas['InboundNote']
    >();
    expectTypeOf(messages.notes.delete).returns.resolves.toEqualTypeOf<
      Schemas['StatusOk']
    >();
  });
});
