/**
 * Safe browser file download helper. Appends the anchor to document.body and
 * defers URL.revokeObjectURL so Safari/Firefox never cancel or truncate the
 * download before the browser finishes reading the Blob.
 */
export const DOWNLOAD_REVOKE_DELAY_MS = 1000;
const LARGE_BLOB_THRESHOLD_BYTES = 5 * 1024 * 1024;
const LARGE_BLOB_REVOKE_DELAY_MS = 10_000;

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = 'noopener';
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  try {
    anchor.click();
  } finally {
    anchor.remove();
    const revokeDelay =
      blob.size > LARGE_BLOB_THRESHOLD_BYTES
        ? LARGE_BLOB_REVOKE_DELAY_MS
        : DOWNLOAD_REVOKE_DELAY_MS;
    window.setTimeout(() => {
      try {
        URL.revokeObjectURL(url);
      } catch {
        // Ignore revoke errors in detached/test environments.
      }
    }, revokeDelay);
  }
}

export function slugifyFilenamePart(value: string, fallback = 'codex'): string {
  const cleaned = value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return cleaned || fallback;
}

export function formatBackupDateStamp(date: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}_${pad(date.getHours())}-${pad(date.getMinutes())}`;
}
