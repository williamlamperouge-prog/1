import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { LoreText } from './LoreText';
import { useUiPreferences } from './UiPreferences';

interface CardDescriptionProps {
  text: string;
}

/**
 * Renders a card description with safe Markdown + lore glossary badges.
 * When `Show Overflow` is OFF (the default), clamps long descriptions to
 * roughly 4 lines and exposes an in-place Read More / Show Less button only
 * when content actually overflows.
 */
export const CardDescription: React.FC<CardDescriptionProps> = ({ text }) => {
  const { showDescriptionOverflow, textScale } = useUiPreferences();
  const [isExpanded, setIsExpanded] = useState(false);
  const [hasOverflow, setHasOverflow] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  const isClamped = !showDescriptionOverflow && !isExpanded;

  const measureOverflow = useCallback(() => {
    const el = contentRef.current;
    if (!el || showDescriptionOverflow) {
      setHasOverflow(false);
      return;
    }
    if (!isExpanded) {
      setHasOverflow(el.scrollHeight > el.clientHeight + 1);
    }
  }, [showDescriptionOverflow, isExpanded]);

  useEffect(() => {
    measureOverflow();
  }, [measureOverflow, text, textScale]);

  useEffect(() => {
    const el = contentRef.current;
    if (!el || showDescriptionOverflow || typeof ResizeObserver === 'undefined') {
      return;
    }
    const observer = new ResizeObserver(() => {
      measureOverflow();
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [measureOverflow, showDescriptionOverflow]);

  if (!text) return null;

  const showToggle = !showDescriptionOverflow && (hasOverflow || isExpanded);

  return (
    <div>
      <div
        ref={contentRef}
        data-clamped={isClamped ? 'true' : 'false'}
        className={isClamped ? 'max-h-[5.75rem] overflow-hidden' : undefined}
      >
        <LoreText text={text} />
      </div>

      {showToggle && (
        <button
          type="button"
          aria-expanded={isExpanded}
          onClick={(e) => {
            e.stopPropagation();
            setIsExpanded((prev) => !prev);
          }}
          onDoubleClick={(e) => e.stopPropagation()}
          className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-[#FACC15] whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#93C5FD] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FACC15]"
        >
          <span>{isExpanded ? 'Show Less' : 'Read More'}</span>
          {isExpanded ? (
            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>
      )}
    </div>
  );
};
