import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isSelfContainedOfflineHtml,
  loadOfflineBundleHtml,
  OFFLINE_BUNDLE_ENDPOINT,
  resolveOfflineBundleStrategy,
} from './offlineBundle';

test('resolveOfflineBundleStrategy chooses dev-endpoint in dev mode', () => {
  assert.equal(
    resolveOfflineBundleStrategy({
      isDev: true,
      protocol: 'http:',
      hasDevEntryScript: true,
    }),
    'dev-endpoint'
  );
});

test('resolveOfflineBundleStrategy chooses dom-serialize for file:// single-file builds', () => {
  assert.equal(
    resolveOfflineBundleStrategy({
      isDev: false,
      protocol: 'file:',
      hasDevEntryScript: false,
    }),
    'dom-serialize'
  );
});

test('resolveOfflineBundleStrategy chooses same-origin for http production/exe hosts', () => {
  assert.equal(
    resolveOfflineBundleStrategy({
      isDev: false,
      protocol: 'http:',
      hasDevEntryScript: false,
    }),
    'same-origin'
  );
});

test('isSelfContainedOfflineHtml rejects dev HTML referencing /src/main.tsx', () => {
  const devHtml =
    '<!doctype html><html><body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>';
  assert.equal(isSelfContainedOfflineHtml(devHtml), false);

  const builtHtml =
    '<!doctype html><html><head><style>body{}</style></head><body><div id="root"></div><script type="module">console.log(1)</script></body></html>';
  assert.equal(isSelfContainedOfflineHtml(builtHtml), true);
});

test('loadOfflineBundleHtml fetches dev endpoint in dev mode', async () => {
  const calls: string[] = [];
  const sampleHtml =
    '<!doctype html><html><body><div id="root"></div><script type="module">window.__ok=1</script></body></html>';
  const html = await loadOfflineBundleHtml({
    isDev: true,
    protocol: 'http:',
    hasDevEntryScript: true,
    fetcher: (async (url: string | URL | Request) => {
      calls.push(String(url));
      return new Response(sampleHtml, { status: 200 });
    }) as typeof fetch,
  });
  assert.deepEqual(calls, [OFFLINE_BUNDLE_ENDPOINT]);
  assert.equal(html, sampleHtml);
});

test('loadOfflineBundleHtml throws when endpoint responds with error', async () => {
  await assert.rejects(
    () =>
      loadOfflineBundleHtml({
        isDev: true,
        protocol: 'http:',
        hasDevEntryScript: true,
        fetcher: (async () => new Response('fail', { status: 500 })) as typeof fetch,
      }),
    /Could not prepare offline app/
  );
});

test('loadOfflineBundleHtml falls back to DOM serialization when same-origin fetch fails', async () => {
  const inlinedHtml =
    '<!doctype html><html><head><style>body{}</style><script type="module">window.__app=1</script></head><body><div id="root"></div></body></html>';
  const html = await loadOfflineBundleHtml({
    isDev: false,
    protocol: 'https:',
    href: 'https://ais-pre-example.run.app/',
    hasDevEntryScript: false,
    fetcher: (async () => {
      throw new TypeError('Failed to fetch');
    }) as typeof fetch,
    serializeDocument: () => inlinedHtml,
  });
  assert.equal(html, inlinedHtml);
});

test('loadOfflineBundleHtml falls back to DOM serialization when same-origin returns login HTML', async () => {
  const inlinedHtml =
    '<!doctype html><html><head><style>body{}</style><script type="module">window.__app=1</script></head><body><div id="root"></div></body></html>';
  const html = await loadOfflineBundleHtml({
    isDev: false,
    protocol: 'https:',
    href: 'https://ais-pre-example.run.app/',
    hasDevEntryScript: false,
    fetcher: (async () => new Response('<html><body>Sign in</body></html>', { status: 200 })) as typeof fetch,
    serializeDocument: () => inlinedHtml,
  });
  assert.equal(html, inlinedHtml);
});
