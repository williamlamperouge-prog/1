export type InlineNode =
  | { type: 'text'; value: string }
  | { type: 'bold'; children: InlineNode[] }
  | { type: 'italic'; children: InlineNode[] }
  | { type: 'strike'; children: InlineNode[] }
  | { type: 'code'; value: string }
  | { type: 'linebreak' };

export type BlockNode =
  | { type: 'paragraph'; children: InlineNode[] }
  | { type: 'unordered-list'; items: InlineNode[][] }
  | { type: 'ordered-list'; items: InlineNode[][] }
  | { type: 'blockquote'; blocks: BlockNode[] };

const UNORDERED_ITEM_RE = /^\s*[-*]\s+(.*)$/;
const ORDERED_ITEM_RE = /^\s*\d+\.\s+(.*)$/;
const BLOCKQUOTE_RE = /^\s*>\s?(.*)$/;

function isWordChar(ch: string | undefined): boolean {
  return Boolean(ch && /[A-Za-z0-9]/.test(ch));
}

function appendText(nodes: InlineNode[], value: string): void {
  if (!value) return;
  const last = nodes[nodes.length - 1];
  if (last && last.type === 'text') {
    last.value += value;
  } else {
    nodes.push({ type: 'text', value });
  }
}

/**
 * Find the matching closing delimiter starting from `searchStart`.
 * Returns the index of the closing delimiter or -1 if unmatched.
 */
function findClosingDelimiter(
  input: string,
  delim: string,
  searchStart: number,
  requireBoundaryAfter = false
): number {
  let idx = searchStart;
  while (idx < input.length) {
    const found = input.indexOf(delim, idx);
    if (found === -1) return -1;
    // Reject escaped delimiters
    let backslashes = 0;
    let p = found - 1;
    while (p >= 0 && input[p] === '\\') {
      backslashes += 1;
      p -= 1;
    }
    if (backslashes % 2 === 1) {
      idx = found + 1;
      continue;
    }
    // Reject empty spans and leading-whitespace closings (e.g. "a * b * c")
    const prevCh = input[found - 1];
    if (found === searchStart || /\s/.test(prevCh ?? '')) {
      idx = found + 1;
      continue;
    }
    if (requireBoundaryAfter && isWordChar(input[found + delim.length])) {
      idx = found + delim.length;
      continue;
    }
    return found;
  }
  return -1;
}

/**
 * Safely parses inline Markdown (**bold**, __bold__, *italic*, _italic_,
 * ~~strike~~, `code`, and \n line breaks) into structured AST nodes.
 * Unmatched markers gracefully fall back to literal text.
 */
const MAX_MARKDOWN_DEPTH = 8;

export function parseInlineMarkdown(input: string, depth = 0): InlineNode[] {
  if (depth >= MAX_MARKDOWN_DEPTH) {
    return input ? [{ type: 'text', value: input }] : [];
  }
  const nodes: InlineNode[] = [];
  let i = 0;

  while (i < input.length) {
    const ch = input[i];

    // Escaped punctuation (e.g. \*, \_, \`, \~)
    if (ch === '\\' && i + 1 < input.length && /[*_`~\\]/.test(input[i + 1])) {
      appendText(nodes, input[i + 1]);
      i += 2;
      continue;
    }

    // Hard/soft line break within a paragraph or list item
    if (ch === '\n') {
      nodes.push({ type: 'linebreak' });
      i += 1;
      continue;
    }

    // Inline code span: `...` (content is literal, never nested)
    if (ch === '`') {
      const close = input.indexOf('`', i + 1);
      if (close > i + 1) {
        nodes.push({ type: 'code', value: input.slice(i + 1, close) });
        i = close + 1;
        continue;
      }
      appendText(nodes, ch);
      i += 1;
      continue;
    }

    // Strikethrough: ~~...~~
    if (ch === '~' && input[i + 1] === '~' && !/\s/.test(input[i + 2] ?? ' ')) {
      const close = findClosingDelimiter(input, '~~', i + 2);
      if (close !== -1) {
        nodes.push({
          type: 'strike',
          children: parseInlineMarkdown(input.slice(i + 2, close)),
        });
        i = close + 2;
        continue;
      }
      appendText(nodes, '~~');
      i += 2;
      continue;
    }

    // Bold+Italic: ***...***
    if (
      ch === '*' &&
      input[i + 1] === '*' &&
      input[i + 2] === '*' &&
      !/\s/.test(input[i + 3] ?? ' ')
    ) {
      const close = findClosingDelimiter(input, '***', i + 3);
      if (close !== -1) {
        nodes.push({
          type: 'bold',
          children: [
            {
              type: 'italic',
              children: parseInlineMarkdown(input.slice(i + 3, close), depth + 1),
            },
          ],
        });
        i = close + 3;
        continue;
      }
      appendText(nodes, '***');
      i += 3;
      continue;
    }

    // Bold: **...**
    if (ch === '*' && input[i + 1] === '*' && !/\s/.test(input[i + 2] ?? ' ')) {
      const close = findClosingDelimiter(input, '**', i + 2);
      if (close !== -1) {
        nodes.push({
          type: 'bold',
          children: parseInlineMarkdown(input.slice(i + 2, close)),
        });
        i = close + 2;
        continue;
      }
      appendText(nodes, '**');
      i += 2;
      continue;
    }

    // Bold: __...__ (avoid intraword underscores like foo__bar)
    if (
      ch === '_' &&
      input[i + 1] === '_' &&
      !isWordChar(input[i - 1]) &&
      !/\s/.test(input[i + 2] ?? ' ')
    ) {
      const close = findClosingDelimiter(input, '__', i + 2, true);
      if (close !== -1) {
        nodes.push({
          type: 'bold',
          children: parseInlineMarkdown(input.slice(i + 2, close)),
        });
        i = close + 2;
        continue;
      }
      appendText(nodes, '__');
      i += 2;
      continue;
    }

    // Italic: *...*
    if (ch === '*' && input[i + 1] !== '*' && !/\s/.test(input[i + 1] ?? ' ')) {
      const close = findClosingDelimiter(input, '*', i + 1);
      if (close !== -1) {
        nodes.push({
          type: 'italic',
          children: parseInlineMarkdown(input.slice(i + 1, close)),
        });
        i = close + 1;
        continue;
      }
      appendText(nodes, ch);
      i += 1;
      continue;
    }

    // Italic: _..._ (avoid snake_case identifiers)
    if (
      ch === '_' &&
      input[i + 1] !== '_' &&
      !isWordChar(input[i - 1]) &&
      !/\s/.test(input[i + 1] ?? ' ')
    ) {
      const close = findClosingDelimiter(input, '_', i + 1, true);
      if (close !== -1) {
        nodes.push({
          type: 'italic',
          children: parseInlineMarkdown(input.slice(i + 1, close)),
        });
        i = close + 1;
        continue;
      }
      appendText(nodes, ch);
      i += 1;
      continue;
    }

    appendText(nodes, ch);
    i += 1;
  }

  return nodes;
}

/**
 * Parses safe Markdown blocks (paragraphs, bullet lists, numbered lists,
 * blockquotes, and line breaks) into a structured AST without generating raw HTML.
 */
export function parseMarkdownBlocks(input: string, depth = 0): BlockNode[] {
  const normalized = input.replace(/\r\n?/g, '\n');
  if (depth >= MAX_MARKDOWN_DEPTH) {
    return normalized.trim()
      ? [{ type: 'paragraph', children: parseInlineMarkdown(normalized, depth) }]
      : [];
  }
  const lines = normalized.split('\n');
  const blocks: BlockNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Skip blank separator lines
    if (line.trim() === '') {
      i += 1;
      continue;
    }

    // Blockquote: consecutive lines beginning with ">"
    if (BLOCKQUOTE_RE.test(line)) {
      const quoteLines: string[] = [];
      while (i < lines.length && BLOCKQUOTE_RE.test(lines[i])) {
        const match = BLOCKQUOTE_RE.exec(lines[i]);
        quoteLines.push(match ? match[1] : '');
        i += 1;
      }
      const innerBlocks = parseMarkdownBlocks(quoteLines.join('\n'), depth + 1);
      if (innerBlocks.length > 0) {
        blocks.push({ type: 'blockquote', blocks: innerBlocks });
      }
      continue;
    }

    // Unordered list: consecutive lines beginning with "- " or "* "
    if (UNORDERED_ITEM_RE.test(line)) {
      const items: InlineNode[][] = [];
      while (i < lines.length && UNORDERED_ITEM_RE.test(lines[i])) {
        const match = UNORDERED_ITEM_RE.exec(lines[i]);
        items.push(parseInlineMarkdown(match ? match[1] : ''));
        i += 1;
      }
      blocks.push({ type: 'unordered-list', items });
      continue;
    }

    // Ordered list: consecutive lines beginning with "1. "
    if (ORDERED_ITEM_RE.test(line)) {
      const items: InlineNode[][] = [];
      while (i < lines.length && ORDERED_ITEM_RE.test(lines[i])) {
        const match = ORDERED_ITEM_RE.exec(lines[i]);
        items.push(parseInlineMarkdown(match ? match[1] : ''));
        i += 1;
      }
      blocks.push({ type: 'ordered-list', items });
      continue;
    }

    // Paragraph: collect lines until blank line or another block starter
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !BLOCKQUOTE_RE.test(lines[i]) &&
      !UNORDERED_ITEM_RE.test(lines[i]) &&
      !ORDERED_ITEM_RE.test(lines[i])
    ) {
      paraLines.push(lines[i]);
      i += 1;
    }
    blocks.push({
      type: 'paragraph',
      children: parseInlineMarkdown(paraLines.join('\n')),
    });
  }

  return blocks;
}
