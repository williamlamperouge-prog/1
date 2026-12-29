export interface ZipEntryInput {
  path: string;
  content: string;
}

const MAX_ZIP_ENTRIES = 65535;

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

export function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

const WINDOWS_RESERVED_NAME_RE = /^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\..*)?$/i;

/** Encodes a JS Date into MS-DOS 16-bit time & date fields in UTC (clamped to >= 1980). */
export function encodeDosDateTime(date: Date): { dosTime: number; dosDate: number } {
  const year = Math.min(2107, Math.max(1980, date.getUTCFullYear()));
  const month = date.getUTCMonth() + 1;
  const day = date.getUTCDate();
  const hours = date.getUTCHours();
  const minutes = date.getUTCMinutes();
  const seconds = Math.floor(date.getUTCSeconds() / 2);
  const dosTime = ((hours & 0x1f) << 11) | ((minutes & 0x3f) << 5) | (seconds & 0x1f);
  const dosDate = (((year - 1980) & 0x7f) << 9) | ((month & 0x0f) << 5) | (day & 0x1f);
  return { dosTime, dosDate };
}

function buildZipParts(
  entries: ZipEntryInput[],
  timestamp: Date
): { parts: Uint8Array<ArrayBuffer>[]; totalLength: number } {
  if (entries.length > MAX_ZIP_ENTRIES) {
    throw new Error(`ZIP archive exceeds maximum entry count (${MAX_ZIP_ENTRIES}).`);
  }

  const seenPathsLower = new Set<string>();
  const encoder = new TextEncoder();
  const { dosTime, dosDate } = encodeDosDateTime(timestamp);
  const localParts: Uint8Array<ArrayBuffer>[] = [];
  const centralParts: Uint8Array<ArrayBuffer>[] = [];
  let offset = 0;

  for (const entry of entries) {
    if (entry.path.includes('\0')) {
      throw new Error('ZIP entry path cannot contain null bytes.');
    }
    const normalizedPath = entry.path.replace(/\\/g, '/').replace(/^\/+/, '');
    if (!normalizedPath) {
      throw new Error('ZIP entry path cannot be empty.');
    }
    if (/^[a-zA-Z]:/.test(normalizedPath) || normalizedPath.includes(':')) {
      throw new Error(`Unsafe ZIP entry path: ${entry.path}`);
    }
    const segments = normalizedPath.split('/');
    if (
      segments.some(
        (seg) =>
          !seg ||
          seg === '.' ||
          seg === '..' ||
          /[<>:"|?*]/.test(seg) ||
          /[. ]$/.test(seg) ||
          WINDOWS_RESERVED_NAME_RE.test(seg)
      )
    ) {
      throw new Error(`Unsafe ZIP entry path: ${entry.path}`);
    }
    const dedupeKey = normalizedPath.toLowerCase();
    if (seenPathsLower.has(dedupeKey)) {
      throw new Error(`Duplicate ZIP entry path: ${normalizedPath}`);
    }
    seenPathsLower.add(dedupeKey);

    const nameBytes = encoder.encode(normalizedPath) as Uint8Array<ArrayBuffer>;
    if (nameBytes.length > 0xffff) {
      throw new Error(`ZIP entry path exceeds 65535 UTF-8 bytes: ${normalizedPath}`);
    }
    const dataBytes = encoder.encode(entry.content) as Uint8Array<ArrayBuffer>;
    if (offset > 0xffffffff || dataBytes.length > 0xffffffff) {
      throw new Error('ZIP archive exceeds standard ZIP32 4 GB limit.');
    }
    const crc = crc32(dataBytes);

    const localHeader = new ArrayBuffer(30);
    const lv = new DataView(localHeader);
    lv.setUint32(0, 0x04034b50, true); // Local file header signature
    lv.setUint16(4, 20, true); // Version needed to extract (2.0)
    lv.setUint16(6, 0x0800, true); // UTF-8 filename flag
    lv.setUint16(8, 0, true); // Compression method: 0 (store)
    lv.setUint16(10, dosTime, true); // Mod time
    lv.setUint16(12, dosDate, true); // Mod date
    lv.setUint32(14, crc, true);
    lv.setUint32(18, dataBytes.length, true);
    lv.setUint32(22, dataBytes.length, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true); // Extra field length

    localParts.push(new Uint8Array(localHeader), nameBytes, dataBytes);

    const centralHeader = new ArrayBuffer(46);
    const cv = new DataView(centralHeader);
    cv.setUint32(0, 0x02014b50, true); // Central directory signature
    cv.setUint16(4, 20, true); // Version made by
    cv.setUint16(6, 20, true); // Version needed
    cv.setUint16(8, 0x0800, true); // UTF-8 flag
    cv.setUint16(10, 0, true); // Compression: store
    cv.setUint16(12, dosTime, true); // Mod time
    cv.setUint16(14, dosDate, true); // Mod date
    cv.setUint32(16, crc, true);
    cv.setUint32(20, dataBytes.length, true);
    cv.setUint32(24, dataBytes.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true); // Extra length
    cv.setUint16(32, 0, true); // Comment length
    cv.setUint16(34, 0, true); // Disk start
    cv.setUint16(36, 0, true); // Internal attrs
    cv.setUint32(38, 0, true); // External attrs
    cv.setUint32(42, offset, true); // Relative offset of local header

    centralParts.push(new Uint8Array(centralHeader), nameBytes);
    offset += 30 + nameBytes.length + dataBytes.length;
    if (offset > 0xffffffff) {
      throw new Error('ZIP archive exceeds standard ZIP32 4 GB limit.');
    }
  }

  const centralSize = centralParts.reduce((sum, part) => sum + part.length, 0);
  const totalLength = offset + centralSize + 22;
  if (centralSize > 0xffffffff || totalLength > 0xffffffff) {
    throw new Error('ZIP archive exceeds standard ZIP32 4 GB limit.');
  }

  const eocd = new ArrayBuffer(22);
  const ev = new DataView(eocd);
  ev.setUint32(0, 0x06054b50, true); // End of central directory signature
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  return { parts: [...localParts, ...centralParts, new Uint8Array(eocd)], totalLength };
}

/**
 * Builds a standard Store-compressed (method 0) ZIP archive from UTF-8 entries
 * with zero runtime dependencies. Compatible with Windows Explorer, macOS
 * Archive Utility, 7-Zip, and Info-ZIP.
 */
export function createZipBytes(
  entries: ZipEntryInput[],
  timestamp: Date = new Date()
): Uint8Array<ArrayBuffer> {
  const { parts, totalLength } = buildZipParts(entries, timestamp);
  const output = new Uint8Array(new ArrayBuffer(totalLength));
  let cursor = 0;
  for (const part of parts) {
    output.set(part, cursor);
    cursor += part.length;
  }
  return output;
}

/**
 * Builds a ZIP Blob directly from chunk parts to avoid allocating an extra
 * contiguous Uint8Array copy in RAM during browser downloads.
 */
export function createZipBlob(
  entries: ZipEntryInput[],
  timestamp: Date = new Date()
): Blob {
  const { parts } = buildZipParts(entries, timestamp);
  return new Blob(parts, { type: 'application/zip' });
}
