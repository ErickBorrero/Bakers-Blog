// Runs the real comment functions against a throwaway local copy of Netlify Blobs.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { BlobsServer } from '@netlify/blobs/server';
import comments from '../netlify/functions/comments.mjs';
import post from '../netlify/functions/comments-post.mjs';
import adminFn from '../netlify/functions/comments-admin.mjs';

const PASSWORD = 'a-long-test-password';
let server, directory;

before(async () => {
  directory = await mkdtemp(join(tmpdir(), 'comments-'));
  server = new BlobsServer({ directory, token: 'test' });
  const { port } = await server.start();
  const url = `http://localhost:${port}`;
  process.env.NETLIFY_BLOBS_CONTEXT = Buffer.from(
    JSON.stringify({ edgeURL: url, uncachedEdgeURL: url, siteID: 'test', token: 'test' }),
  ).toString('base64');
  process.env.COMMENTS_ADMIN_PASSWORD = PASSWORD;
});
after(async () => {
  await server.stop();
  await rm(directory, { recursive: true, force: true });
});

const call = (fn, method, path, body, cookie) =>
  fn(new Request(`https://example.com${path}`, {
    method,
    headers: { ...(body && { 'content-type': 'application/json' }), ...(cookie && { cookie }) },
    body: body && JSON.stringify(body),
  }));
const add = (entry, name = 'Ana', message = 'Looks delicious!', extra = {}) =>
  call(post, 'POST', '/api/comments/post', { entry, name, message, ...extra });
const read = async (entry, cookie) =>
  (await call(comments, 'GET', `/api/comments?entry=${entry}`, null, cookie)).json();
const signIn = async () => {
  const res = await call(adminFn, 'POST', '/api/comments/admin', { password: PASSWORD });
  assert.equal(res.status, 200);
  return res.headers.get('set-cookie').split(';')[0];
};

test('a comment shows right away, only on its own entry', async () => {
  assert.equal((await add('entryA', '  Ana ', 'Hi\n\n\n\nthere')).status, 201);
  await add('entryAB');
  const { admin, comments: list } = await read('entryA');
  assert.equal(admin, false);
  assert.deepEqual(list.map((c) => [c.name, c.message]), [['Ana', 'Hi\n\nthere']]);
});

test('comments posted at the same moment are all kept', async () => {
  await Promise.all(Array.from({ length: 10 }, (_, i) => add('busy', `Guest ${i}`)));
  assert.equal((await read('busy')).comments.length, 10);
});

test('empty, too long, spam-trap and bad-entry comments are refused', async () => {
  const refused = [
    add('bad', ' '), add('bad', 'Ana', ' '), add('bad', 'x'.repeat(61)), add('bad', 'Ana', 'x'.repeat(2001)),
    add('bad', 'Ana', 'Hi', { website: 'spam.example' }), add('../bad'), add(''),
  ];
  for (const res of await Promise.all(refused)) assert.equal(res.status, 400);
  assert.equal((await read('bad')).comments.length, 0);
});

test('only a signed-in admin can delete or see every comment', async () => {
  const { comment } = await (await add('entryD')).json();
  const path = `/api/comments?id=${encodeURIComponent(comment.id)}`;
  const forged = `comments_admin=${Date.now() + 1e9}.${'0'.repeat(64)}`;
  for (const cookie of [undefined, forged, 'comments_admin=', 'comments_admin=x.y']) {
    assert.equal((await call(comments, 'DELETE', path, null, cookie)).status, 401);
    assert.equal((await call(comments, 'GET', '/api/comments', null, cookie)).status, 401);
  }
  assert.equal((await read('entryD')).comments.length, 1);

  const cookie = await signIn();
  assert.equal((await read('entryD', cookie)).admin, true);
  const all = await (await call(comments, 'GET', '/api/comments', null, cookie)).json();
  assert.ok(all.comments.some((c) => c.id === comment.id));
  assert.equal((await call(comments, 'DELETE', path, null, cookie)).status, 200);
  assert.equal((await read('entryD')).comments.length, 0);
});

test('a wrong password is refused, and changing the password signs everyone out', async () => {
  assert.equal((await call(adminFn, 'POST', '/api/comments/admin', { password: 'nope' })).status, 401);
  const cookie = await signIn();
  process.env.COMMENTS_ADMIN_PASSWORD = 'another-long-password';
  assert.equal((await read('entryA', cookie)).admin, false);
  process.env.COMMENTS_ADMIN_PASSWORD = PASSWORD;
});

test('without a proper password, comments are off', async () => {
  for (const p of ['', 'short']) {
    process.env.COMMENTS_ADMIN_PASSWORD = p;
    assert.equal((await add('off')).status, 503);
    assert.equal((await call(comments, 'GET', '/api/comments?entry=off')).status, 503);
    assert.equal((await call(adminFn, 'POST', '/api/comments/admin', { password: p })).status, 503);
  }
  process.env.COMMENTS_ADMIN_PASSWORD = PASSWORD;
});
