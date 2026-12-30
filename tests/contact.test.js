import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { POST } from '../api/contact.js';

const valid = { name: 'Test Visitor', email: 'visitor@example.com', message: 'Hello, I like your work.' };
const realFetch = globalThis.fetch;
let sent;
let visitor = 0;

const send = (body, ip = `10.0.0.${++visitor}`) =>
  POST(new Request('http://localhost/api/contact', {
    method: 'POST',
    headers: { 'x-forwarded-for': ip },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  }));

beforeEach(() => {
  sent = [];
  process.env.RESEND_API_KEY = 'test-key';
  process.env.CONTACT_TO_EMAIL = 'owner@example.com';
  globalThis.fetch = async (url, options) => {
    sent.push(JSON.parse(options.body));
    return Response.json({ id: '1' });
  };
});
afterEach(() => { globalThis.fetch = realFetch; });

test('sends a valid message, with replies going to the visitor', async () => {
  assert.equal((await send(valid)).status, 200);
  assert.deepEqual(sent[0].to, ['owner@example.com']);
  assert.equal(sent[0].reply_to, valid.email);
  assert.match(sent[0].text, /I like your work/);
});

test('rejects missing or invalid fields', async () => {
  const response = await send({ name: '', email: 'nope', message: 'short' });
  assert.equal(response.status, 400);
  assert.deepEqual(Object.keys((await response.json()).errors), ['name', 'email', 'message']);
  assert.equal(sent.length, 0);
});

test('rejects a body that is not JSON', async () => {
  assert.equal((await send('not json')).status, 400);
  assert.equal((await send('null')).status, 400);
});

test('drops messages that fill in the hidden field', async () => {
  await send({ ...valid, website: 'http://spam.example' });
  assert.equal(sent.length, 0);
});

test('keeps line breaks out of the subject', async () => {
  await send({ ...valid, name: 'A\r\nBcc: x@example.com' });
  assert.doesNotMatch(sent[0].subject, /[\r\n]/);
});

test('reports an error when the key is missing', async () => {
  delete process.env.RESEND_API_KEY;
  assert.equal((await send(valid)).status, 503);
});

test('reports an error when the email service fails', async () => {
  globalThis.fetch = async () => new Response('no', { status: 403 });
  assert.equal((await send(valid)).status, 502);
});

test('limits repeated messages from one visitor', async () => {
  for (let i = 0; i < 5; i++) assert.equal((await send(valid, '9.9.9.9')).status, 200);
  assert.equal((await send(valid, '9.9.9.9')).status, 429);
});

test('ignores spaces and quotes around pasted settings', async () => {
  process.env.CONTACT_TO_EMAIL = ' "owner@example.com" \n';
  assert.equal((await send(valid)).status, 200);
  assert.deepEqual(sent[0].to, ['owner@example.com']);
});

test('shows the failure reason on previews only', async () => {
  globalThis.fetch = async () => new Response('bad key', { status: 401 });
  process.env.VERCEL_ENV = 'preview';
  assert.match((await (await send(valid)).json()).error, /401: bad key/);
  process.env.VERCEL_ENV = 'production';
  assert.doesNotMatch((await (await send(valid)).json()).error, /401/);
  delete process.env.VERCEL_ENV;
});
