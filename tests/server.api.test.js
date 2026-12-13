import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/app.js';

let server;
let baseUrl;

test.before(async () => {
  const app = createApp();
  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

test.after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('GET /get returns all 9 snacks and category counts', async () => {
  const res = await fetch(`${baseUrl}/get`);
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type') || '', /application\/json/);

  const body = await res.json();
  assert.equal(body.category, 'all');
  assert.equal(body.total, 9);
  assert.equal(body.items.length, 9);
  assert.deepEqual(body.counts, {
    all: 9,
    savory: 3,
    sweet: 3,
    drinks: 3,
  });
});

test('GET /get?category= filters each category case-insensitively', async () => {
  for (const [query, expected] of [
    ['Savory', 'savory'],
    ['SWEET', 'sweet'],
    ['drinks', 'drinks'],
    ['ALL', 'all'],
  ]) {
    const res = await fetch(`${baseUrl}/get?category=${encodeURIComponent(query)}`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.category, expected);

    if (expected === 'all') {
      assert.equal(body.items.length, 9);
    } else {
      assert.equal(body.items.length, 3);
      assert.ok(body.items.every((item) => item.category === expected));
    }

    assert.deepEqual(body.counts, {
      all: 9,
      savory: 3,
      sweet: 3,
      drinks: 3,
    });
  }
});

test('GET /get?category=invalid returns 400 with allowed categories', async () => {
  const res = await fetch(`${baseUrl}/get?category=unknown`);
  assert.equal(res.status, 400);
  const body = await res.json();
  assert.equal(body.error, 'Invalid category');
  assert.deepEqual(body.allowed, ['all', 'savory', 'sweet', 'drinks']);
});

test('static index HTML and all 9 local food photos are served with HTTP 200', async () => {
  const htmlRes = await fetch(`${baseUrl}/`);
  assert.equal(htmlRes.status, 200);
  const html = await htmlRes.text();
  assert.match(html, /Snack Quest/);
  assert.match(html, /Surprise me/i);
  assert.match(html, /DevFest 2026/);
  assert.match(html, /Unlock the Agentic Era/);
  assert.match(html, /href="\/favicon\.svg"/);

  const faviconRes = await fetch(`${baseUrl}/favicon.svg`);
  assert.equal(faviconRes.status, 200);
  assert.match(faviconRes.headers.get('content-type') || '', /image\/svg\+xml/);

  const dataRes = await fetch(`${baseUrl}/get`);
  const { items } = await dataRes.json();

  for (const item of items) {
    const imgRes = await fetch(`${baseUrl}${item.image}`);
    assert.equal(imgRes.status, 200, `Failed to fetch ${item.image}`);
    assert.match(imgRes.headers.get('content-type') || '', /^image\//);
  }
});
