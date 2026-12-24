export const CODEX_WRITE_TOKEN_HEADER = 'x-codex-write-token';
export const CODEX_WRITE_TOKEN_META = 'codex-write-token';

/**
 * Reads the ephemeral per-session write token injected by the Vite dev server
 * into `<meta name="codex-write-token">`. Returns null on offline/production
 * builds or environments where no token meta tag was injected.
 */
export function getCodexWriteToken(): string | null {
  if (typeof document === 'undefined') return null;
  const meta = document.querySelector(`meta[name="${CODEX_WRITE_TOKEN_META}"]`);
  const content = meta?.getAttribute('content')?.trim() ?? '';
  return content.length > 0 ? content : null;
}

/**
 * Merges the dev-server write token header into a HeadersInit record when a
 * session token is present.
 */
export function withCodexWriteTokenHeader(
  baseHeaders: Record<string, string> = {}
): Record<string, string> {
  const token = getCodexWriteToken();
  if (!token) return baseHeaders;
  return {
    ...baseHeaders,
    [CODEX_WRITE_TOKEN_HEADER]: token,
  };
}
