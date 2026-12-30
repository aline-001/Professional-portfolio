import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { GET, PUT, POST, storage } from '../api/works.js';

const PASSWORD = 'a long pässword';
const JPEG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(200)]);
const good = { title: 'My work', desc: 'What it does', tech: ['C'], link: 'https://example.com' };
let files;
let visitor = 0;

const call = (handler, { method = 'GET', body, password = PASSWORD, query = '', ip = `10.1.0.${++visitor}` } = {}) =>
  handler(new Request(`http://localhost/api/works${query}`, {
    method, body,
    headers: { authorization: `Bearer ${Buffer.from(password).toString('base64')}`, 'x-forwarded-for': ip },
  }));
const save = (works, options) => call(PUT, { method: 'PUT', body: JSON.stringify({ works }), ...options });

beforeEach(() => {
  files = {};
  process.env.ADMIN_PASSWORD = PASSWORD;
  process.env.BLOB_STORE_ID = 'test';
  storage.put = async (name, content) => { files[name] = content; return { url: `https://x.public.blob.vercel-storage.com/${name}` }; };
  storage.get = async (name) => (files[name] ? { stream: new Response(files[name]).body } : null);
});

test('nothing saved yet returns null, so the site uses its own list', async () => {
  assert.deepEqual(await (await call(GET)).json(), { works: null });
});
test('saves a list and gives it to visitors', async () => {
  assert.equal((await save([good])).status, 200);
  assert.equal((await (await call(GET, { password: '' })).json()).works[0].title, 'My work');
});
test('refuses a wrong password everywhere', async () => {
  const password = 'wrong';
  assert.equal((await save([good], { password })).status, 401);
  assert.equal((await call(POST, { method: 'POST', body: JPEG, password })).status, 401);
  assert.equal((await call(GET, { query: '?admin', password })).status, 401);
  assert.deepEqual(files, {});
});
test('stops working without a strong password in Vercel', async () => {
  process.env.ADMIN_PASSWORD = 'short';
  assert.equal((await save([good], { password: 'short' })).status, 503);
});
test('blocks repeated guesses', async () => {
  for (let i = 0; i < 8; i++) await save([good], { password: 'no', ip: '7.7.7.7' });
  assert.equal((await save([good], { ip: '7.7.7.7' })).status, 429);
});
test('refuses unsafe links, outside pictures and missing text', async () => {
  for (const bad of [{ link: 'javascript:alert(1)' }, { image: 'https://evil.example/x.jpg' }, { image: '//evil.example/x.jpg' }, { title: '' }, { desc: '' }]) {
    assert.equal((await save([{ ...good, ...bad }])).status, 400);
  }
});
test('accepts pictures and refuses other files', async () => {
  assert.match((await (await call(POST, { method: 'POST', body: JPEG })).json()).url, /^https:.*\.jpg$/);
  assert.equal((await call(POST, { method: 'POST', body: Buffer.alloc(500, 60) })).status, 400);
});
test('visitors still get the site when storage is down', async () => {
  storage.get = async () => { throw new Error('down'); };
  assert.deepEqual(await (await call(GET)).json(), { works: null });
  assert.equal((await call(GET, { query: '?admin' })).status, 502);
});
