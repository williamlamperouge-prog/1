import { describe, expect, it } from 'vitest';
import { parseInlineMarkdown, parseMarkdownBlocks } from './markdownParser';

describe('markdownParser', () => {
  it('parses bold, italic, bold+italic, strike, code, and linebreaks inline', () => {
    const nodes = parseInlineMarkdown(
      '**bold** *italic* ***both*** ~~gone~~ `code`\nnext'
    );
    expect(nodes).toEqual([
      { type: 'bold', children: [{ type: 'text', value: 'bold' }] },
      { type: 'text', value: ' ' },
      { type: 'italic', children: [{ type: 'text', value: 'italic' }] },
      { type: 'text', value: ' ' },
      {
        type: 'bold',
        children: [{ type: 'italic', children: [{ type: 'text', value: 'both' }] }],
      },
      { type: 'text', value: ' ' },
      { type: 'strike', children: [{ type: 'text', value: 'gone' }] },
      { type: 'text', value: ' ' },
      { type: 'code', value: 'code' },
      { type: 'linebreak' },
      { type: 'text', value: 'next' },
    ]);
  });

  it('preserves snake_case identifiers and unmatched markers safely', () => {
    expect(parseInlineMarkdown('keep foo_bar_baz untouched')).toEqual([
      { type: 'text', value: 'keep foo_bar_baz untouched' },
    ]);
    expect(parseInlineMarkdown('unclosed **bold and *italic')).toEqual([
      { type: 'text', value: 'unclosed **bold and *italic' },
    ]);
    expect(parseInlineMarkdown('2 * 3 * 4')).toEqual([
      { type: 'text', value: '2 * 3 * 4' },
    ]);
  });

  it('keeps escaped markers and literal HTML untouched', () => {
    expect(parseInlineMarkdown('\\*not italic\\*')).toEqual([
      { type: 'text', value: '*not italic*' },
    ]);
    expect(parseInlineMarkdown('<script>alert(1)</script>')).toEqual([
      { type: 'text', value: '<script>alert(1)</script>' },
    ]);
  });

  it('parses paragraphs, unordered lists, ordered lists, and nested blockquotes', () => {
    const blocks = parseMarkdownBlocks(
      [
        'First paragraph',
        'still first',
        '',
        '- Alpha',
        '- **Beta**',
        '',
        '1. One',
        '2. Two',
        '',
        '> Quoted *lore*',
        '> - Quoted item',
      ].join('\n')
    );

    expect(blocks.map((b) => b.type)).toEqual([
      'paragraph',
      'unordered-list',
      'ordered-list',
      'blockquote',
    ]);

    expect(blocks[0]).toEqual({
      type: 'paragraph',
      children: [
        { type: 'text', value: 'First paragraph' },
        { type: 'linebreak' },
        { type: 'text', value: 'still first' },
      ],
    });
    expect(blocks[3]).toEqual({
      type: 'blockquote',
      blocks: [
        {
          type: 'paragraph',
          children: [
            { type: 'text', value: 'Quoted ' },
            { type: 'italic', children: [{ type: 'text', value: 'lore' }] },
          ],
        },
        {
          type: 'unordered-list',
          items: [[{ type: 'text', value: 'Quoted item' }]],
        },
      ],
    });
  });

  it('returns empty array for blank input', () => {
    expect(parseMarkdownBlocks('')).toEqual([]);
    expect(parseMarkdownBlocks('   \n\n  ')).toEqual([]);
  });
});
