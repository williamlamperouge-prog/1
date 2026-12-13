import React, { useId, useRef, useState } from 'react';
import { LORE_GLOSSARY, type LoreTermEntry } from '../data/powersAndSetting';

interface LoreTextProps {
  text: string;
}

const NORMALIZED_GLOSSARY = new Map<string, LoreTermEntry>(
  LORE_GLOSSARY.map((entry) => [
    entry.term.replace(/[’']/g, "'").toLowerCase(),
    entry,
  ])
);

const ESCAPED_PATTERNS = LORE_GLOSSARY.map((entry) =>
  entry.term
    .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    .replace(/'/g, "['’]")
);

const TERM_REGEX = new RegExp(`\\b(${ESCAPED_PATTERNS.join('|')})\\b`, 'gi');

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
        onClick={() => {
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
          if (e.key === 'Escape') {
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

export const LoreText: React.FC<LoreTextProps> = ({ text }) => {
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  TERM_REGEX.lastIndex = 0;

  while ((match = TERM_REGEX.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const matchedText = match[0];
    const normalized = matchedText.replace(/[’']/g, "'").toLowerCase();
    const entry = NORMALIZED_GLOSSARY.get(normalized);
    if (entry) {
      parts.push(
        <LoreTermBadge
          key={`${match.index}-${matchedText}`}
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

  return <>{parts}</>;
};
