import React, { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { parseCpInput, parsePrerequisitesInput } from "../utils/cyoaEngine";
import { ModalShell } from "./ModalShell";
import { useQuickAddFieldPreferences } from "./UiPreferences";

export interface QuickAddDraft {
  title: string;
  universe: string;
  cpDelta: number;
  requires: string[];
  description: string;
  categoryLabel?: string;
  grantsTags?: string[];
  customInputLabel?: string;
}

interface QuickAddChoiceModalProps {
  isOpen: boolean;
  heading: string;
  defaultUniverse?: string;
  defaultCategoryLabel?: string;
  onClose: () => void;
  onCreate: (draft: QuickAddDraft) => void;
}

export const QuickAddChoiceModal: React.FC<QuickAddChoiceModalProps> = ({
  isOpen,
  heading,
  defaultUniverse = "Universal",
  defaultCategoryLabel = "",
  onClose,
  onCreate,
}) => {
  const {
    showQuickAddCategory,
    showQuickAddNoteLabel,
    showQuickAddGrantsTags,
  } = useQuickAddFieldPreferences();
  const [title, setTitle] = useState("");
  const [universe, setUniverse] = useState(defaultUniverse);
  const [cpDelta, setCpDelta] = useState("0");
  const [categoryLabel, setCategoryLabel] = useState(defaultCategoryLabel);
  const [requires, setRequires] = useState("");
  const [grantsTags, setGrantsTags] = useState("");
  const [customInputLabel, setCustomInputLabel] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTitle("");
      setUniverse(defaultUniverse);
      setCpDelta("0");
      setCategoryLabel(defaultCategoryLabel);
      setRequires("");
      setGrantsTags("");
      setCustomInputLabel("");
      setDescription("");
      setError(null);
    }
  }, [isOpen, defaultUniverse, defaultCategoryLabel]);

  if (!isOpen) return null;

  const handleCreate = () => {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError("Title is required.");
      return;
    }
    const parsedCp = parseCpInput(cpDelta);
    if (parsedCp === null) {
      setError(
        "Choice Points must be a number (negative = cost, positive = gain).",
      );
      return;
    }
    const trimmedTag = showQuickAddCategory ? categoryLabel.trim() : "";
    const parsedGrants = showQuickAddGrantsTags ? parsePrerequisitesInput(grantsTags) : [];
    const trimmedCustomInput = showQuickAddNoteLabel ? customInputLabel.trim() : "";
    const draft: QuickAddDraft = {
      title: trimmedTitle,
      universe: universe.trim() || "Universal",
      cpDelta: parsedCp,
      requires: parsePrerequisitesInput(requires),
      description: description.trim(),
    };
    if (trimmedTag) draft.categoryLabel = trimmedTag;
    if (parsedGrants.length > 0) draft.grantsTags = parsedGrants;
    if (trimmedCustomInput) draft.customInputLabel = trimmedCustomInput;
    onCreate(draft);
  };

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      ariaLabelledBy="quick-add-title"
      initialFocusRef={titleInputRef}
      panelClassName="flex max-h-[85vh] w-full max-w-lg flex-col rounded-md border border-[#CA8A04] bg-[#060910] shadow-2xl"
    >
      <div className="flex items-start justify-between gap-4 border-b border-[#856414]/50 p-5">
          <div>
            <h2
              id="quick-add-title"
              className="font-display text-2xl font-semibold text-[#FACC15]"
            >
              Quick-Add Choice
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
              htmlFor="quick-add-title-input"
              className="block text-xs font-medium text-[#CBD5E1]"
            >
              Title
            </label>
            <input
              ref={titleInputRef}
              id="quick-add-title-input"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Prehensile Tail"
              className="mt-1.5 w-full rounded border border-[#856414] bg-[#0B0F19] px-3 py-2 text-sm text-[#F3F4F6] placeholder:text-[#64748B] focus:border-[#FACC15] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="quick-add-universe"
                className="block text-xs font-medium text-[#CBD5E1]"
              >
                Universe
              </label>
              <input
                id="quick-add-universe"
                type="text"
                value={universe}
                onChange={(e) => setUniverse(e.target.value)}
                placeholder="e.g., Universal"
                className="mt-1.5 w-full rounded border border-[#856414] bg-[#0B0F19] px-3 py-2 text-sm text-[#F3F4F6] placeholder:text-[#64748B] focus:border-[#FACC15] focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="quick-add-cp"
                className="block text-xs font-medium text-[#CBD5E1]"
              >
                Choice Points
              </label>
              <input
                id="quick-add-cp"
                type="text"
                value={cpDelta}
                onChange={(e) => setCpDelta(e.target.value)}
                placeholder="-10 cost or 10 gain"
                className="mt-1.5 w-full rounded border border-[#856414] bg-[#0B0F19] px-3 py-2 font-mono text-sm text-[#F3F4F6] placeholder:text-[#64748B] focus:border-[#FACC15] focus:outline-none"
              />
            </div>
          </div>

          {(showQuickAddCategory || showQuickAddNoteLabel) && (
            <div
              className={`grid gap-4 ${
                showQuickAddCategory && showQuickAddNoteLabel ? "grid-cols-2" : "grid-cols-1"
              }`}
            >
              {showQuickAddCategory && (
                <div>
                  <label
                    htmlFor="quick-add-tag"
                    className="block text-xs font-medium text-[#CBD5E1]"
                  >
                    Tag / Category
                  </label>
                  <input
                    id="quick-add-tag"
                    type="text"
                    value={categoryLabel}
                    onChange={(e) => setCategoryLabel(e.target.value)}
                    placeholder="e.g., Social, Physical, Custom"
                    className="mt-1.5 w-full rounded border border-[#856414] bg-[#0B0F19] px-3 py-2 text-sm text-[#F3F4F6] placeholder:text-[#64748B] focus:border-[#FACC15] focus:outline-none"
                  />
                </div>
              )}
              {showQuickAddNoteLabel && (
                <div>
                  <label
                    htmlFor="quick-add-custom-input"
                    className="block text-xs font-medium text-[#CBD5E1]"
                  >
                    Player Note Label
                  </label>
                  <input
                    id="quick-add-custom-input"
                    type="text"
                    value={customInputLabel}
                    onChange={(e) => setCustomInputLabel(e.target.value)}
                    placeholder="Optional prompt when selected"
                    className="mt-1.5 w-full rounded border border-[#856414] bg-[#0B0F19] px-3 py-2 text-sm text-[#F3F4F6] placeholder:text-[#64748B] focus:border-[#FACC15] focus:outline-none"
                  />
                </div>
              )}
            </div>
          )}

          <div>
            <label
              htmlFor="quick-add-requires"
              className="block text-xs font-medium text-[#CBD5E1]"
            >
              Requires
            </label>
            <input
              id="quick-add-requires"
              type="text"
              value={requires}
              onChange={(e) => setRequires(e.target.value)}
              placeholder="Comma-separated (empty = none)"
              className="mt-1.5 w-full rounded border border-[#856414] bg-[#0B0F19] px-3 py-2 text-sm text-[#F3F4F6] placeholder:text-[#64748B] focus:border-[#FACC15] focus:outline-none"
            />
          </div>

          {showQuickAddGrantsTags && (
            <div>
              <label
                htmlFor="quick-add-grants"
                className="block text-xs font-medium text-[#CBD5E1]"
              >
                Grants Tags
              </label>
              <input
                id="quick-add-grants"
                type="text"
                value={grantsTags}
                onChange={(e) => setGrantsTags(e.target.value)}
                placeholder="Comma-separated prerequisite tags granted"
                className="mt-1.5 w-full rounded border border-[#856414] bg-[#0B0F19] px-3 py-2 text-sm text-[#F3F4F6] placeholder:text-[#64748B] focus:border-[#FACC15] focus:outline-none"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="quick-add-description"
              className="block text-xs font-medium text-[#CBD5E1]"
            >
              Description
            </label>
            <textarea
              id="quick-add-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What does this choice do?"
              rows={4}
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
            Insert Choice
          </button>
        </div>
    </ModalShell>
  );
};
