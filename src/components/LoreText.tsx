import React, { useId, useMemo, useRef, useState } from 'react';
import { LORE_GLOSSARY, type LoreTermEntry } from '../data/powersAndSetting';
import {
  parseMarkdownBlocks,
  type BlockNode,
  type InlineNode,
} from '../utils/markdownParser';

interface LoreTextProps {
  text: string;
}

function normalizeGlossaryKey(raw: string): string {
  return raw.replace(/[’']/g, "'").toLowerCase();
}

function escapeGlossaryPattern(raw: string): string {
  return raw
    .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    .replace(/[’']/g, "['’]");
}

let cachedGlossaryMap: Map<string, LoreTermEntry> | null = null;
let cachedTermRegex: RegExp | null = null;

function getGlossaryMatcher(): { map: Map<string, LoreTermEntry>; regex: RegExp | null } {
  if (cachedGlossaryMap) {
    return { map: cachedGlossaryMap, regex: cachedTermRegex };
  }
  const map = new Map<string, LoreTermEntry>();
  const surfaceForms: string[] = [];

  for (const entry of LORE_GLOSSARY) {
    const candidates = [entry.term, ...(entry.aliases ?? [])];
    for (const form of candidates) {
      const normalized = normalizeGlossaryKey(form);
      if (!normalized || map.has(normalized)) continue;
      map.set(normalized, entry);
      surfaceForms.push(form);
    }
  }

  // Match longer phrases first so aliases like "Juice of Sapho" win over "Sapho".
  surfaceForms.sort((a, b) => b.length - a.length);
  const escaped = surfaceForms.map(escapeGlossaryPattern);
  // Unicode-aware boundaries handle curly/straight apostrophes and accented letters.
  const regex =
    escaped.length > 0
      ? new RegExp(`(?<![\\p{L}\\p{N}_])(${escaped.join('|')})(?![\\p{L}\\p{N}_])`, 'giu')
      : null;

  cachedGlossaryMap = map;
  cachedTermRegex = regex;
  return { map, regex };
}

const LoreTermBadge: React.FC<{
  displayText: string;
  entry: LoreTermEntry;
}> = ({ displayText, entry }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  const pointerDownRef = useRef(false);
  const tooltipId = useId();

  const open = isHovered || isFocused || isPinned;

  return (
    <span
      className="relative inline-block"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <button
        type="button"
        onPointerDown={() => {
          pointerDownRef.current = true;
        }}
        onPointerCancel={() => {
          pointerDownRef.current = false;
        }}
        onPointerLeave={() => {
          pointerDownRef.current = false;
        }}
        onClick={(e) => {
          e.stopPropagation();
          setIsPinned((prev) => !prev);
          pointerDownRef.current = false;
        }}
        onFocus={() => {
          if (!pointerDownRef.current) {
            setIsFocused(true);
          }
          pointerDownRef.current = false;
        }}
        onBlur={() => {
          setIsFocused(false);
          setIsPinned(false);
          pointerDownRef.current = false;
        }}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && open) {
            e.stopPropagation();
            setIsHovered(false);
            setIsFocused(false);
            setIsPinned(false);
          }
        }}
        aria-expanded={open}
        aria-describedby={open ? tooltipId : undefined}
        aria-label={`${displayText} — ${entry.franchise} lore definition`}
        className="inline font-medium text-[#FACC15] underline decoration-dotted decoration-[#CA8A04] underline-offset-4 hover:text-[#93C5FD] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FACC15]"
      >
        {displayText}
      </button>
      {open && (
        <span
          id={tooltipId}
          role="tooltip"
          className="absolute bottom-full left-0 z-50 mb-2 w-60 max-w-[calc(100vw-3rem)] rounded border border-[#FACC15] bg-[#0B101D] p-3 text-left text-xs leading-relaxed text-[#F3F4F6] shadow-xl sm:left-1/2 sm:-translate-x-1/2"
        >
          <span className="block font-semibold text-[#FACC15]">
            {entry.term} · {entry.franchise}
          </span>
          <span className="mt-1 block text-[#E5E7EB]">{entry.definition}</span>
        </span>
      )}
    </span>
  );
};

function renderGlossaryText(text: string, keyPrefix: string): React.ReactNode[] {
  const { map, regex } = getGlossaryMatcher();
  if (!regex) return [text];
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  regex.lastIndex = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const matchedText = match[0];
    const normalized = normalizeGlossaryKey(matchedText);
    const entry = map.get(normalized);
    if (entry) {
      parts.push(
        <LoreTermBadge
          key={`${keyPrefix}-${match.index}-${matchedText}`}
          displayText={matchedText}
          entry={entry}
        />
      );
    } else {
      parts.push(matchedText);
    }
    lastIndex = match.index + matchedText.length;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts;
}

function renderInlineNodes(nodes: InlineNode[], keyPrefix: string): React.ReactNode[] {
  return nodes.map((node, index) => {
    const key = `${keyPrefix}-${index}`;
    switch (node.type) {
      case 'text':
        return (
          <React.Fragment key={key}>
            {renderGlossaryText(node.value, key)}
          </React.Fragment>
        );
      case 'bold':
        return (
          <strong key={key} className="font-semibold text-[#F8FAFC]">
            {renderInlineNodes(node.children, key)}
          </strong>
        );
      case 'italic':
        return (
          <em key={key} className="italic">
            {renderInlineNodes(node.children, key)}
          </em>
        );
      case 'strike':
        return (
          <del key={key} className="line-through opacity-80">
            {renderInlineNodes(node.children, key)}
          </del>
        );
      case 'code':
        return (
          <code
            key={key}
            className="rounded border border-[#856414]/40 bg-[#0B0F19] px-1 py-0.5 font-mono text-[0.85em] text-[#FDE047]"
          >
            {node.value}
          </code>
        );
      case 'linebreak':
        return <br key={key} />;
    }
  });
}

function renderBlockNodes(blocks: BlockNode[], keyPrefix: string): React.ReactNode[] {
  return blocks.map((block, index) => {
    const key = `${keyPrefix}-b${index}`;
    switch (block.type) {
      case 'paragraph':
        return (
          <p key={key} className={index > 0 ? 'mt-2' : undefined}>
            {renderInlineNodes(block.children, key)}
          </p>
        );
      case 'unordered-list':
        return (
          <ul
            key={key}
            className={`list-disc space-y-1 pl-5 ${index > 0 ? 'mt-2' : ''}`}
          >
            {block.items.map((item, itemIdx) => (
              <li key={`${key}-li${itemIdx}`}>
                {renderInlineNodes(item, `${key}-li${itemIdx}`)}
              </li>
            ))}
          </ul>
        );
      case 'ordered-list':
        return (
          <ol
            key={key}
            className={`list-decimal space-y-1 pl-5 ${index > 0 ? 'mt-2' : ''}`}
          >
            {block.items.map((item, itemIdx) => (
              <li key={`${key}-li${itemIdx}`}>
                {renderInlineNodes(item, `${key}-li${itemIdx}`)}
              </li>
            ))}
          </ol>
        );
      case 'blockquote':
        return (
          <blockquote
            key={key}
            className={`rounded border border-[#856414]/40 bg-[#0B0F19]/80 px-3 py-2 italic text-[#CBD5E1] ${
              index > 0 ? 'mt-2' : ''
            }`}
          >
            {renderBlockNodes(block.blocks, key)}
          </blockquote>
        );
    }
  });
}

export const LoreText: React.FC<LoreTextProps> = React.memo(({ text }) => {
  const blocks = useMemo(() => parseMarkdownBlocks(text), [text]);
  const rendered = useMemo(() => {
    if (blocks.length === 0) return null;
    // Keep a lone paragraph inline-wrapped so existing <p><LoreText /></p> callers remain valid HTML.
    if (blocks.length === 1 && blocks[0].type === 'paragraph') {
      return renderInlineNodes(blocks[0].children, 'p0');
    }
    return renderBlockNodes(blocks, 'root');
  }, [blocks]);

  if (rendered === null) {
    return null;
  }
  return <>{rendered}</>;
});
