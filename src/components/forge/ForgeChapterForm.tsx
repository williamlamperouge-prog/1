import React from 'react';
import type { CyoaGroup } from '../../types/cyoa';

interface ForgeChapterFormProps {
  inputClasses: string;
  newGroupTitle: string;
  newGroupSubtitle: string;
  newGroupChapter: CyoaGroup['chapter'];
  onChangeTitle: (value: string) => void;
  onChangeSubtitle: (value: string) => void;
  onChangeChapter: (value: CyoaGroup['chapter']) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const ForgeChapterForm: React.FC<ForgeChapterFormProps> = ({
  inputClasses,
  newGroupTitle,
  newGroupSubtitle,
  newGroupChapter,
  onChangeTitle,
  onChangeSubtitle,
  onChangeChapter,
  onSubmit,
}) => (
  <form onSubmit={onSubmit} className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
    <div>
      <label
        htmlFor="new-group-title"
        className="block text-xs font-medium text-[#CBD5E1]"
      >
        Chapter Title
      </label>
      <input
        id="new-group-title"
        type="text"
        required
        value={newGroupTitle}
        onChange={(e) => onChangeTitle(e.target.value)}
        placeholder="e.g., Companions & Contracts"
        className={inputClasses}
      />
    </div>
    <div>
      <label
        htmlFor="new-group-subtitle"
        className="block text-xs font-medium text-[#CBD5E1]"
      >
        Subtitle
      </label>
      <input
        id="new-group-subtitle"
        type="text"
        value={newGroupSubtitle}
        onChange={(e) => onChangeSubtitle(e.target.value)}
        placeholder="Brief chapter summary"
        className={inputClasses}
      />
    </div>
    <div>
      <label
        htmlFor="new-group-chapter"
        className="block text-xs font-medium text-[#CBD5E1]"
      >
        Section Classification
      </label>
      <select
        id="new-group-chapter"
        value={newGroupChapter}
        onChange={(e) => onChangeChapter(e.target.value as CyoaGroup['chapter'])}
        className={inputClasses}
      >
        <option value="Mind & Psyche">Mind &amp; Psyche</option>
        <option value="Form & Species">Form &amp; Species</option>
        <option value="Wardrobe & Restraint">Wardrobe &amp; Restraint</option>
        <option value="Fate & Systems">Fate &amp; Systems</option>
        <option value="Drawbacks Meta">Drawbacks Meta</option>
      </select>
    </div>
    <div className="sm:col-span-3">
      <button
        type="submit"
        className="rounded border border-[#CA8A04] bg-black px-4 py-2 text-xs font-medium text-[#FACC15] transition-colors hover:border-[#FACC15] hover:bg-[#1B2B5C]"
      >
        Create Chapter
      </button>
    </div>
  </form>
);
