import React, { useEffect, useRef, useState } from 'react';
import { Check, X } from 'lucide-react';
import { useUiPreferences } from './UiPreferences';
import { validatePrerequisiteInput } from '../utils/prereqLogic';

interface InlineEditFieldProps {
  /** Current committed value rendered while the field is not being edited. */
  value: string;
  /** Accessible field label; also drives special-casing (e.g. 'Prerequisites' honors the UI preference). */
  fieldLabel: string;
  /** 'text' = inline input, 'textarea' = multi-line input, 'tag-select' = dropdown of selectOptions. */
  mode: 'text' | 'textarea' | 'tag-select';
  /** Choices for mode='tag-select'. */
  selectOptions?: string[];
  /** Placeholder text while the draft is empty. */
  placeholder?: string;
  /** When true, committing an empty string is allowed (otherwise commit is refused). */
  allowEmpty?: boolean;
  /** When true the field renders as a block element (full row) instead of inline. */
  block?: boolean;
  /** Extra classes for the non-editing display element. */
  displayClassName?: string;
  /** Extra classes for the editing input element. */
  inputClassName?: string;
  /** data-testid for component tests. */
  testId?: string;
  /** Optional custom display renderer; defaults to the plain value text. */
  renderDisplay?: () => React.ReactNode;
  /** Category used to enforce per-scope inline editing locks (defaults to 'card'). */
  editScope?: 'card' | 'chapter' | 'section';
  /** Called with the next value when the user commits an edit (Enter, blur, or select change). */
  onCommit: (nextValue: string) => void;
}

export const InlineEditField: React.FC<InlineEditFieldProps> = ({
  value,
  fieldLabel,
  mode,
  selectOptions = [],
  placeholder,
  allowEmpty = false,
  block = false,
  displayClassName = '',
  inputClassName = '',
  testId,
  renderDisplay,
  editScope = 'card',
  onCommit,
}) => {
  const {
    showEditor,
    showPrerequisites,
    lockCardEditing,
    lockChapterEditing,
    lockSectionEditing,
  } = useUiPreferences();
  const isLocked =
    (editScope === 'card' && lockCardEditing) ||
    (editScope === 'chapter' && lockChapterEditing) ||
    (editScope === 'section' && lockSectionEditing);
  const canEdit = showEditor && !isLocked;
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const [validationError, setValidationError] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>(null);
  const cancelledRef = useRef(false);

  useEffect(() => {
    if (!canEdit && isEditing) {
      setIsEditing(false);
      setValidationError(null);
      setDraft(value);
    }
  }, [canEdit, isEditing, value]);

  useEffect(() => {
    if (!isEditing) {
      setDraft(value);
    }
  }, [value, isEditing]);

  useEffect(() => {
    if (!isEditing) return;
    const el = inputRef.current;
    if (!el) return;
    el.focus();
    if ('select' in el && mode === 'text') {
      el.select();
    }
  }, [isEditing, mode]);

  const isPrerequisiteField = fieldLabel === 'Prerequisites';
  if (isPrerequisiteField && !showPrerequisites) {
    return null;
  }

  const openEditor = () => {
    cancelledRef.current = false;
    setValidationError(null);
    setDraft(value);
    setIsEditing(true);
  };

  const commit = () => {
    if (cancelledRef.current) return;
    const trimmed = draft.trim();
    if (!allowEmpty && trimmed.length === 0) {
      setDraft(value);
      setValidationError(null);
      setIsEditing(false);
      return;
    }
    if (isPrerequisiteField) {
      const err = validatePrerequisiteInput(trimmed);
      if (err) {
        setValidationError(err);
        return;
      }
    }
    setValidationError(null);
    if (trimmed !== value.trim()) {
      onCommit(trimmed);
    }
    setIsEditing(false);
  };

  const cancel = () => {
    cancelledRef.current = true;
    setValidationError(null);
    setDraft(value);
    setIsEditing(false);
  };

  const handleContainerBlur = (e: React.FocusEvent<HTMLDivElement>) => {
    const related = e.relatedTarget as Node | null;
    if (related && containerRef.current?.contains(related)) {
      return;
    }
    if (!related && typeof document !== 'undefined' && !document.hasFocus()) {
      return;
    }
    commit();
  };

  if (isEditing) {
    const Wrapper = block ? 'div' : 'span';
    const selectList =
      mode === 'tag-select' && value && !selectOptions.includes(value)
        ? [value, ...selectOptions]
        : selectOptions;

    return (
      <Wrapper
        ref={containerRef as React.RefObject<HTMLDivElement & HTMLSpanElement>}
        onBlur={handleContainerBlur}
        onClick={(e) => e.stopPropagation()}
        onDoubleClick={(e) => e.stopPropagation()}
        className={
          block
            ? 'mt-1 flex flex-col gap-1.5 rounded border border-[#FACC15] bg-[#0B0F19] p-2'
            : 'inline-flex flex-wrap items-center gap-1 rounded border border-[#FACC15] bg-[#0B0F19] px-1.5 py-1 align-middle'
        }
      >
        {mode === 'textarea' ? (
          <textarea
            ref={inputRef as React.RefObject<HTMLTextAreaElement>}
            data-testid={testId ? `${testId}-input` : undefined}
            aria-label={`Edit ${fieldLabel}`}
            rows={3}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing) return;
              if (e.key === 'Escape') {
                e.preventDefault();
                cancel();
              } else if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                commit();
              }
            }}
            placeholder={placeholder}
            className={`w-full rounded border border-[#856414] bg-black px-2.5 py-1.5 text-sm leading-relaxed text-[#F3F4F6] placeholder:text-[#64748B] focus:border-[#FACC15] focus:outline-none ${inputClassName}`}
          />
        ) : mode === 'tag-select' ? (
          <select
            ref={inputRef as React.RefObject<HTMLSelectElement>}
            data-testid={testId ? `${testId}-input` : undefined}
            aria-label={`Edit ${fieldLabel}`}
            value={draft}
            onChange={(e) => {
              if (cancelledRef.current) return;
              const nextVal = e.target.value;
              setDraft(nextVal);
              if (nextVal !== value) {
                onCommit(nextVal);
              }
              setIsEditing(false);
            }}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing) return;
              if (e.key === 'Escape') {
                e.preventDefault();
                cancel();
              } else if (e.key === 'Enter') {
                e.preventDefault();
                commit();
              }
            }}
            className={`rounded border border-[#856414] bg-black px-2 py-1 text-xs font-medium text-[#F3F4F6] focus:border-[#FACC15] focus:outline-none ${inputClassName}`}
          >
            {selectList.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        ) : (
          <input
            ref={inputRef as React.RefObject<HTMLInputElement>}
            data-testid={testId ? `${testId}-input` : undefined}
            type="text"
            aria-label={`Edit ${fieldLabel}`}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing) return;
              if (e.key === 'Escape') {
                e.preventDefault();
                cancel();
              } else if (e.key === 'Enter') {
                e.preventDefault();
                commit();
              }
            }}
            placeholder={placeholder}
            className={`min-w-[140px] flex-1 rounded border border-[#856414] bg-black px-2 py-1 text-xs text-[#F3F4F6] placeholder:text-[#64748B] focus:border-[#FACC15] focus:outline-none ${inputClassName}`}
          />
        )}

        <span className="inline-flex items-center gap-1 self-end">
          <button
            type="button"
            onClick={commit}
            aria-label={`Save ${fieldLabel}`}
            className="inline-flex items-center gap-1 rounded border border-[#FACC15] bg-[#1B2B5C] px-2 py-0.5 text-[11px] font-semibold text-[#FACC15] hover:bg-[#1E3A8A]"
          >
            <Check className="h-3 w-3" aria-hidden="true" />
            <span>Save</span>
          </button>
          <button
            type="button"
            onMouseDown={() => {
              cancelledRef.current = true;
            }}
            onClick={cancel}
            aria-label={`Cancel editing ${fieldLabel}`}
            className="inline-flex items-center gap-1 rounded border border-[#856414] bg-black px-2 py-0.5 text-[11px] font-medium text-[#CBD5E1] hover:border-[#FB923C] hover:text-[#FB923C]"
          >
            <X className="h-3 w-3" aria-hidden="true" />
            <span>Cancel</span>
          </button>
        </span>
        {isPrerequisiteField && (
          <span className="basis-full text-[10px] leading-snug text-[#94A3B8]">
            Supports comma/AND, OR / |, NOT / !, and parentheses (e.g. (A OR B) AND NOT C).
          </span>
        )}
        {validationError && (
          <span role="alert" className="basis-full text-[10px] font-medium text-[#FB923C]">
            {validationError}
          </span>
        )}
      </Wrapper>
    );
  }

  const DisplayTag = block ? 'div' : 'span';

  if (!canEdit) {
    return (
      <DisplayTag data-testid={testId} className={displayClassName}>
        {renderDisplay ? renderDisplay() : value}
      </DisplayTag>
    );
  }

  const isEmpty = value.trim().length === 0;

  return (
    <DisplayTag
      data-testid={testId}
      onDoubleClick={(e) => {
        e.stopPropagation();
        openEditor();
      }}
      title={`Double-click to edit ${fieldLabel}`}
      className={`cursor-text rounded-sm transition-colors hover:outline hover:outline-1 hover:outline-dashed hover:outline-[#CA8A04]/75 ${displayClassName}`}
    >
      {renderDisplay ? (
        renderDisplay()
      ) : isEmpty ? (
        <span className="italic text-[#64748B]">
          {placeholder ?? `Double-click to add ${fieldLabel.toLowerCase()}`}
        </span>
      ) : (
        value
      )}
    </DisplayTag>
  );
};
