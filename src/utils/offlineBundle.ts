export const OFFLINE_BUNDLE_ENDPOINT = '/__offline-bundle.html';
export const OFFLINE_BUNDLE_FILENAME = 'multiverse-codex-offline.html';

export type OfflineBundleStrategy = 'dev-endpoint' | 'same-origin' | 'dom-serialize';

export interface OfflineStrategyContext {
  isDev: boolean;
  protocol: string;
  hasDevEntryScript: boolean;
}

export function resolveOfflineBundleStrategy(
  ctx: OfflineStrategyContext
): OfflineBundleStrategy {
  if (ctx.isDev) {
    return 'dev-endpoint';
  }
  if (ctx.protocol === 'file:' && !ctx.hasDevEntryScript) {
    return 'dom-serialize';
  }
  return 'same-origin';
}

export function isSelfContainedOfflineHtml(html: string): boolean {
  if (!html || !html.includes('<div id="root"')) {
    return false;
  }
  if (/<script\b[^>]*\bsrc=["'][^"']*(?:\/src\/main\.tsx|\/@vite\/client)["']/i.test(html)) {
    return false;
  }
  if (/<link\b[^>]*\brel=["'](?:[^"']*\s)?stylesheet(?:\s[^"']*)?["'][^>]*\bhref=["'](?:https?:)?\/\//i.test(html)) {
    return false;
  }
  if (/<link\b[^>]*\bhref=["'](?:https?:)?\/\/[^"']*["'][^>]*\brel=["'](?:[^"']*\s)?stylesheet(?:\s[^"']*)?["']/i.test(html)) {
    return false;
  }
  if (/<link\b[^>]*\brel=["'](?:[^"']*\s)?modulepreload(?:\s[^"']*)?["']/i.test(html)) {
    return false;
  }
  return /<script\b/i.test(html);
}

export function serializeCleanDocumentHtml(doc: Document | undefined = typeof document !== 'undefined' ? document : undefined): string {
  if (!doc?.documentElement) {
    return '';
  }
  const clone = doc.documentElement.cloneNode(true) as HTMLElement;
  clone.removeAttribute('style');
  clone.querySelectorAll('meta[name="codex-write-token"]').forEach((el) => el.remove());
  const root = clone.querySelector('#root');
  if (root) {
    root.replaceChildren();
  }
  return '<!doctype html>\n' + clone.outerHTML;
}

export async function loadOfflineBundleHtml(
  deps: {
    isDev?: boolean;
    protocol?: string;
    href?: string;
    hasDevEntryScript?: boolean;
    serializeDocument?: () => string;
    fetcher?: typeof fetch;
  } = {}
): Promise<string> {
  const isDev = deps.isDev ?? Boolean(import.meta.env?.DEV);
  const protocol = deps.protocol ?? (typeof window !== 'undefined' ? window.location.protocol : 'https:');
  const href = deps.href ?? (typeof window !== 'undefined' ? window.location.href : '/');
  const hasDevEntryScript =
    deps.hasDevEntryScript ??
    (typeof document !== 'undefined'
      ? Boolean(document.querySelector('script[src*="/src/main.tsx"]'))
      : false);
  const fetcher = deps.fetcher ?? fetch;
  const strategy = resolveOfflineBundleStrategy({ isDev, protocol, hasDevEntryScript });
  const getSerialized = () =>
    deps.serializeDocument ? deps.serializeDocument() : serializeCleanDocumentHtml();

  if (strategy === 'dom-serialize') {
    const html = getSerialized();
    if (!isSelfContainedOfflineHtml(html)) {
      throw new Error('The current document is not a self-contained offline bundle.');
    }
    return html;
  }

  const fetchWithTimeout = async (url: string, init: RequestInit): Promise<Response> => {
    if (typeof AbortController === 'undefined') {
      return fetcher(url, init);
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      return await fetcher(url, { ...init, signal: controller.signal });
    } finally {
      clearTimeout(timer);
    }
  };

  if (strategy === 'same-origin') {
    try {
      const fetchHref = href.split('#')[0];
      const response = await fetchWithTimeout(fetchHref, { credentials: 'same-origin' });
      if (response.ok) {
        const html = await response.text();
        if (isSelfContainedOfflineHtml(html)) {
          return html;
        }
      }
    } catch {
      // Static/shared preview proxies may reject same-origin fetch on auth/CORS redirects;
      // fall back to serializing the already-inlined production document directly.
    }
    const fallbackHtml = getSerialized();
    if (isSelfContainedOfflineHtml(fallbackHtml)) {
      return fallbackHtml;
    }
    throw new Error('The offline single-file bundle is unavailable on this host.');
  }

  const targetUrl = OFFLINE_BUNDLE_ENDPOINT;
  const response = await fetchWithTimeout(targetUrl, { credentials: 'same-origin', cache: 'no-store' });
  if (!response.ok) {
    throw new Error(`Could not prepare offline app (${response.status}).`);
  }
  const html = await response.text();
  if (!isSelfContainedOfflineHtml(html)) {
    throw new Error('The offline single-file bundle is unavailable on this host.');
  }
  return html;
}
