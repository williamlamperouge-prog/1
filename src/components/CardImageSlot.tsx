import React, { useEffect, useState } from 'react';
import { ImageOff, ImagePlus, Pencil, Trash2 } from 'lucide-react';
import { formatObjectPosition } from '../utils/cardImageCrop';
import { useCardImage, useCardImages } from './CardImagesProvider';
import { useCardUiPreferences } from './UiPreferences';

interface CardImageSlotProps {
  entryId: string;
  title: string;
  isSelected?: boolean;
  isLocked?: boolean;
  className?: string;
}

/**
 * Reusable 5:3 per-card media slot.
 * - Hidden completely when "Show Card Images" is turned off.
 * - Empty slots collapse when reading or when card editing is locked, and
 *   show a subtle dashed add trigger when editing is enabled.
 * - Populated images render in an aspect-[5/3] cover frame with focal-point
 *   cropping, graceful broken-URL fallback, and hover/focus edit actions.
 */
export const CardImageSlot: React.FC<CardImageSlotProps> = React.memo(({
  entryId,
  title,
  isSelected = false,
  isLocked = false,
  className = '',
}) => {
  const { showCardImages, showEditor, lockCardEditing } = useCardUiPreferences();
  const { openImageEditor, removeImage } = useCardImages();
  const [imgError, setImgError] = useState(false);

  const image = useCardImage(entryId);
  const canEdit = showEditor && !lockCardEditing;

  useEffect(() => {
    setImgError(false);
  }, [image?.src, image?.updatedAt]);

  if (!showCardImages) {
    return null;
  }

  if (!image) {
    if (!canEdit) {
      return null;
    }
    return (
      <button
        type="button"
        data-testid={`card-image-empty-${entryId}`}
        onClick={(e) => {
          e.stopPropagation();
          openImageEditor(entryId, title);
        }}
        aria-label={`Add 5:3 image for ${title}`}
        className={`group/img mb-3 flex aspect-[5/3] w-full items-center justify-center gap-2 rounded border border-dashed border-[#856414]/60 bg-[#05080F] text-xs font-medium text-[#94A3B8] transition-colors duration-150 hover:border-[#FACC15] hover:bg-[#0B1226] hover:text-[#FACC15] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FACC15] ${className}`}
      >
        <ImagePlus className="h-4 w-4 shrink-0 text-[#CA8A04] group-hover/img:text-[#FACC15]" aria-hidden="true" />
        <span>Add 5:3 Image</span>
      </button>
    );
  }

  return (
    <div
      data-testid={`card-image-slot-${entryId}`}
      className={`group/img relative mb-3 aspect-[5/3] w-full overflow-hidden rounded border transition-colors duration-150 ${
        isSelected
          ? 'border-[#FACC15]'
          : isLocked
          ? 'border-[#3F3518]'
          : 'border-[#856414]/80'
      } bg-[#05080F] ${className}`}
    >
      {imgError ? (
        <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-gradient-to-br from-[#0B0F19] to-[#05070C] px-4 text-center">
          <ImageOff className="h-5 w-5 text-[#CA8A04]" aria-hidden="true" />
          <p className="text-xs font-medium text-[#CBD5E1] line-clamp-1">{title}</p>
          <p className="text-[11px] text-[#94A3B8]">Image failed to load</p>
        </div>
      ) : (
        <img
          src={image.src}
          alt={title}
          loading="lazy"
          decoding="async"
          width={600}
          height={360}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className={`h-full w-full object-cover transition-opacity duration-150 ${
            isLocked ? 'opacity-60 grayscale-[35%]' : 'opacity-100'
          }`}
          style={{ objectPosition: formatObjectPosition(image.focalX, image.focalY) }}
        />
      )}

      {canEdit && (
        <div className="absolute inset-x-0 bottom-0 flex items-center justify-end gap-1.5 bg-gradient-to-t from-black/85 via-black/50 to-transparent p-2 opacity-0 transition-opacity duration-150 group-hover/img:opacity-100 group-focus-within/img:opacity-100">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              openImageEditor(entryId, title);
            }}
            aria-label={`Edit image for ${title}`}
            className="inline-flex items-center gap-1 rounded border border-[#CA8A04] bg-black/85 px-2 py-1 text-[11px] font-medium text-[#FACC15] hover:border-[#FACC15] hover:bg-[#1B2B5C]"
          >
            <Pencil className="h-3 w-3" aria-hidden="true" />
            <span>Edit</span>
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              void removeImage(entryId);
            }}
            aria-label={`Remove image for ${title}`}
            className="inline-flex items-center gap-1 rounded border border-[#856414] bg-black/85 px-2 py-1 text-[11px] font-medium text-[#CBD5E1] hover:border-[#FB923C] hover:text-[#FB923C]"
          >
            <Trash2 className="h-3 w-3" aria-hidden="true" />
            <span>Remove</span>
          </button>
        </div>
      )}
    </div>
  );
});
