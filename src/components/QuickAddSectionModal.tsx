import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { CYOA_CHAPTER_VALUES } from '../data/constants';
import type { CyoaGroup } from '../types/cyoa';

export interface QuickAddSectionDraft {
  title: string;
  subtitle: string;
  chapter?: CyoaGroup['chapter'];
}

interface QuickAddSectionModalProps {
  isOpen: boolean;
  modalTitle?: string;
  heading: string;
  showChapterSelect?: boolean;
  defaultChapter?: CyoaGroup['chapter'];
  titlePlaceholder?: string;
  subtitlePlaceholder?: string;
  submitLabel?: string;
  onClose: () => void;
  onCreate: (draft: QuickAddSectionDraft) => void;
}

export const QuickAddSectionModal: React.FC<QuickAddSectionModalProps> = ({
  isOpen,
  modalTitle = 'Insert Section',
  heading,
  showChapterSelect = false,
  defaultChapter = 'Fate & Systems',
  titlePlaceholder = 'e.g., Relic Weapons',
  subtitlePlaceholder = 'Describe what belongs in this section...',
  submitLabel = 'Insert Section',
  onClose,
  onCreate,
}) => {
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [chapter, setChapter] = useState<CyoaGroup['chapter']>(defaultChapter);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setTitle('');
      setSubtitle('');
      setChapter(defaultChapter);
      setError(null);
    }
  }, [isOpen, defaultChapter]);

  if (!isOpen) return null;

  const handleCreate = () => {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError('Section title is required.');
      return;
    }
    onCreate({
      title: trimmedTitle,
      subtitle: subtitle.trim(),
      chapter: showChapterSelect ? chapter : undefined,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-add-section-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[85vh] w-full max-w-lg flex-col rounded-md border border-[#CA8A04] bg-[#060910] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#856414]/50 p-5">
          <div>
            <h2
              id="quick-add-section-title"
              className="font-display text-2xl font-semibold text-[#FACC15]"
            >
              {modalTitle}
            </h2>
            <p className="mt-1 text-xs text-[#CBD5E1]">{heading}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded border border-[#856414] px-2 py-1 text-[#CBD5E1] hover:border-[#FB923C] hover:text-[#FB923C]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-5">
          <div>
            <label
              htmlFor="quick-add-section-title-input"
              className="block text-xs font-medium text-[#CBD5E1]"
            >
              Title
            </label>
            <input
              id="quick-add-section-title-input"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleCreate();
                } else if (e.key === 'Escape') {
                  e.preventDefault();
                  onClose();
                }
              }}
              placeholder={titlePlaceholder}
              autoFocus
              className="mt-1.5 w-full rounded border border-[#856414] bg-[#0B0F19] px-3 py-2 text-sm text-[#F3F4F6] placeholder:text-[#64748B] focus:border-[#FACC15] focus:outline-none"
            />
          </div>

          {showChapterSelect && (
            <div>
              <label
                htmlFor="quick-add-section-chapter"
                className="block text-xs font-medium text-[#CBD5E1]"
              >
                Chapter
              </label>
              <select
                id="quick-add-section-chapter"
                value={chapter}
                onChange={(e) => setChapter(e.target.value as CyoaGroup['chapter'])}
                className="mt-1.5 w-full rounded border border-[#856414] bg-[#0B0F19] px-3 py-2 text-sm text-[#F3F4F6] focus:border-[#FACC15] focus:outline-none"
              >
                {CYOA_CHAPTER_VALUES.map((ch) => (
                  <option key={ch} value={ch}>
                    {ch}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label
              htmlFor="quick-add-section-subtitle"
              className="block text-xs font-medium text-[#CBD5E1]"
            >
              Description / Subtitle
            </label>
            <textarea
              id="quick-add-section-subtitle"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder={subtitlePlaceholder}
              rows={3}
              className="mt-1.5 w-full rounded border border-[#856414] bg-[#0B0F19] px-3 py-2 text-sm text-[#F3F4F6] placeholder:text-[#64748B] focus:border-[#FACC15] focus:outline-none"
            />
          </div>

          {error && (
            <p role="status" className="text-xs font-medium text-[#FB923C]">
              {error}
            </p>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-[#856414]/40 p-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded border border-[#856414] px-3 py-1.5 text-xs font-medium text-[#CBD5E1] hover:border-[#FB923C] hover:text-[#FB923C]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleCreate}
            className="rounded border border-[#FACC15] bg-[#1B2B5C] px-4 py-1.5 text-xs font-semibold text-[#FACC15] hover:bg-[#1E3A8A]"
          >
            {submitLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
