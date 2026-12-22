import React, { useEffect, useRef, useState } from 'react';
import { ImagePlus, Link2, Trash2, Upload, X } from 'lucide-react';
import {
  CARD_IMAGE_MAX_ZOOM,
  CARD_IMAGE_MIN_ZOOM,
  clamp,
  computeCropRect,
  formatObjectPosition,
  isSafeImageUrl,
  renderCroppedImageBlob,
} from '../utils/cardImageCrop';
import type { ResolvedCardImage } from './CardImagesProvider';

interface CardImageModalProps {
  isOpen: boolean;
  entryId: string;
  entryTitle: string;
  existingImage: ResolvedCardImage | null;
  onClose: () => void;
  onSaveBlob: (entryId: string, blob: Blob, focalX: number, focalY: number) => Promise<void>;
  onSaveUrl: (entryId: string, url: string, focalX: number, focalY: number) => Promise<void>;
  onRemove: (entryId: string) => Promise<void>;
}

const FOCAL_PRESETS: { label: string; x: number; y: number }[] = [
  { label: 'Center', x: 50, y: 50 },
  { label: 'Top', x: 50, y: 15 },
  { label: 'Bottom', x: 50, y: 85 },
  { label: 'Left', x: 15, y: 50 },
  { label: 'Right', x: 85, y: 50 },
];

export const CardImageModal: React.FC<CardImageModalProps> = ({
  isOpen,
  entryId,
  entryTitle,
  existingImage,
  onClose,
  onSaveBlob,
  onSaveUrl,
  onRemove,
}) => {
  const [tab, setTab] = useState<'upload' | 'url'>('upload');
  const [selectedFileUrl, setSelectedFileUrl] = useState<string | null>(null);
  const [selectedFileName, setSelectedFileName] = useState<string>('');
  const [selectedFileIsGif, setSelectedFileIsGif] = useState(false);
  const [naturalSize, setNaturalSize] = useState<{ w: number; h: number } | null>(null);
  const [zoom, setZoom] = useState(1);
  const [focalX, setFocalX] = useState(50);
  const [focalY, setFocalY] = useState(50);
  const [urlInput, setUrlInput] = useState('');
  const [urlStatus, setUrlStatus] = useState<'idle' | 'loading' | 'ok' | 'error'>('idle');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cropImgRef = useRef<HTMLImageElement>(null);
  const cropBoxRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ startX: number; startY: number; fx: number; fy: number } | null>(
    null
  );
  const tempFileUrlRef = useRef<string | null>(null);

  const revokeTempUrl = () => {
    if (tempFileUrlRef.current) {
      URL.revokeObjectURL(tempFileUrlRef.current);
      tempFileUrlRef.current = null;
    }
  };

  useEffect(() => {
    if (!isOpen) {
      revokeTempUrl();
      return;
    }
    setError(null);
    setSaving(false);
    setZoom(1);
    setSelectedFileUrl(null);
    setSelectedFileName('');
    setSelectedFileIsGif(false);
    setNaturalSize(null);
    revokeTempUrl();

    if (existingImage?.mode === 'url') {
      setTab('url');
      setUrlInput(existingImage.src);
      setUrlStatus('loading');
      setFocalX(existingImage.focalX);
      setFocalY(existingImage.focalY);
    } else if (existingImage?.mode === 'blob') {
      setTab('upload');
      setUrlInput('');
      setUrlStatus('idle');
      setFocalX(existingImage.focalX);
      setFocalY(existingImage.focalY);
    } else {
      setTab('upload');
      setUrlInput('');
      setUrlStatus('idle');
      setFocalX(50);
      setFocalY(50);
    }
  }, [isOpen, entryId, existingImage]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    return () => revokeTempUrl();
  }, []);

  if (!isOpen) return null;

  const activeUploadSrc = selectedFileUrl ?? (existingImage?.mode === 'blob' ? existingImage.src : null);
  const trimmedUrl = urlInput.trim();
  const urlValid = isSafeImageUrl(trimmedUrl);

  const handleFilePicked = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please choose a PNG, JPEG, or WebP image file.');
      return;
    }
    setError(null);
    revokeTempUrl();
    const objectUrl = URL.createObjectURL(file);
    tempFileUrlRef.current = objectUrl;
    setSelectedFileUrl(objectUrl);
    setSelectedFileName(file.name);
    setSelectedFileIsGif(file.type === 'image/gif');
    setZoom(1);
    setFocalX(50);
    setFocalY(50);
    setNaturalSize(null);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!activeUploadSrc) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { startX: e.clientX, startY: e.clientY, fx: focalX, fy: focalY };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current || !cropBoxRef.current) return;
    const rect = cropBoxRef.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    const sensitivity = 100 / Math.max(0.75, zoom);
    setFocalX(clamp(dragRef.current.fx - (dx / rect.width) * sensitivity, 0, 100));
    setFocalY(clamp(dragRef.current.fy - (dy / rect.height) * sensitivity, 0, 100));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragRef.current) {
      dragRef.current = null;
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    }
  };

  const computePreviewImgStyle = (): React.CSSProperties => {
    if (!naturalSize) {
      return {
        width: '100%',
        height: '100%',
        objectFit: 'cover',
        objectPosition: formatObjectPosition(focalX, focalY),
      };
    }
    const crop = computeCropRect({
      naturalWidth: naturalSize.w,
      naturalHeight: naturalSize.h,
      zoom,
      focalX,
      focalY,
    });
    const widthPct = (naturalSize.w / crop.sw) * 100;
    const heightPct = (naturalSize.h / crop.sh) * 100;
    const leftPct = -(crop.sx / crop.sw) * 100;
    const topPct = -(crop.sy / crop.sh) * 100;
    return {
      position: 'absolute',
      width: `${widthPct}%`,
      height: `${heightPct}%`,
      left: `${leftPct}%`,
      top: `${topPct}%`,
      maxWidth: 'none',
      maxHeight: 'none',
      userSelect: 'none',
      pointerEvents: 'none',
    };
  };

  const handleSave = async () => {
    setError(null);
    if (tab === 'url') {
      if (!urlValid) {
        setError('Enter a valid http:// or https:// image URL.');
        return;
      }
      setSaving(true);
      try {
        await onSaveUrl(entryId, trimmedUrl, focalX, focalY);
        onClose();
      } catch {
        setError('Could not save this image URL.');
      } finally {
        setSaving(false);
      }
      return;
    }

    if (!activeUploadSrc || !cropImgRef.current) {
      setError('Select an image file to upload first.');
      return;
    }

    setSaving(true);
    try {
      const blob = await renderCroppedImageBlob(cropImgRef.current, {
        zoom,
        focalX,
        focalY,
      });
      await onSaveBlob(entryId, blob, 50, 50);
      onClose();
    } catch {
      setError('Failed to crop and save this image. Try another PNG, JPEG, or WebP file.');
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = async () => {
    setSaving(true);
    try {
      await onRemove(entryId);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="card-image-modal-title"
      data-testid="card-image-modal"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-xl rounded-md border border-[#CA8A04] bg-[#060910] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-[#856414]/50 pb-3">
          <div className="min-w-0">
            <h2
              id="card-image-modal-title"
              className="font-display text-2xl font-semibold text-[#FACC15] truncate"
            >
              Card Image (5:3)
            </h2>
            <p className="mt-0.5 text-xs text-[#CBD5E1] truncate">{entryTitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close card image editor"
            className="rounded border border-[#856414] p-1.5 text-[#CBD5E1] hover:border-[#FACC15] hover:text-[#FACC15]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div
          className="mt-4 flex items-center gap-1 rounded border border-[#856414] bg-[#0B0F19] p-1"
          role="tablist"
          aria-label="Image source"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'upload'}
            onClick={() => {
              setTab('upload');
              setError(null);
            }}
            className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              tab === 'upload'
                ? 'bg-[#1B2B5C] text-[#FACC15]'
                : 'text-[#CBD5E1] hover:text-[#FACC15]'
            }`}
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Upload &amp; Crop</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'url'}
            onClick={() => {
              setTab('url');
              setError(null);
            }}
            className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              tab === 'url'
                ? 'bg-[#1B2B5C] text-[#FACC15]'
                : 'text-[#CBD5E1] hover:text-[#FACC15]'
            }`}
          >
            <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Image URL</span>
          </button>
        </div>

        {tab === 'upload' ? (
          <div className="mt-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                className="sr-only"
                data-testid="card-image-file-input"
                onChange={(e) => {
                  handleFilePicked(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded border border-[#CA8A04] bg-[#0B0F19] px-3.5 py-2 text-xs font-medium text-[#FACC15] hover:bg-[#1B2B5C] whitespace-nowrap"
              >
                <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{activeUploadSrc ? 'Choose Different File' : 'Choose Image File'}</span>
              </button>
              <span className="font-mono text-xs text-[#94A3B8] truncate max-w-[260px]">
                {selectedFileName || (existingImage?.mode === 'blob' ? 'Current saved crop' : 'Max 600 × 360 · 5:3')}
              </span>
            </div>
            {selectedFileIsGif && (
              <p className="text-xs text-[#FB923C]">
                GIF animation is not preserved — cropping saves a static 5:3 image.
              </p>
            )}

            <div
              ref={cropBoxRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              aria-label="5:3 crop preview area — drag to reposition"
              className={`relative aspect-[5/3] w-full overflow-hidden rounded border border-[#856414] bg-black ${
                activeUploadSrc ? 'cursor-grab active:cursor-grabbing touch-none' : 'flex items-center justify-center'
              }`}
            >
              {activeUploadSrc ? (
                <>
                  <img
                    ref={cropImgRef}
                    src={activeUploadSrc}
                    alt={`Crop preview for ${entryTitle}`}
                    draggable={false}
                    onLoad={(e) => {
                      const img = e.currentTarget;
                      if (img.naturalWidth > 0 && img.naturalHeight > 0) {
                        setNaturalSize({ w: img.naturalWidth, h: img.naturalHeight });
                      }
                    }}
                    style={computePreviewImgStyle()}
                  />
                  {/* Subtle rule-of-thirds crop guide */}
                  <div className="pointer-events-none absolute inset-0" aria-hidden="true">
                    <div className="absolute inset-y-0 left-1/3 border-l border-white/20" />
                    <div className="absolute inset-y-0 left-2/3 border-l border-white/20" />
                    <div className="absolute inset-x-0 top-1/3 border-t border-white/20" />
                    <div className="absolute inset-x-0 top-2/3 border-t border-white/20" />
                  </div>
                </>
              ) : (
                <div className="px-6 text-center text-xs text-[#94A3B8]">
                  <Upload className="mx-auto mb-2 h-6 w-6 text-[#CA8A04]" aria-hidden="true" />
                  <p>Upload a PNG, JPEG, or WebP file to crop it to 5:3.</p>
                </div>
              )}
            </div>

            {activeUploadSrc && (
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <label
                    htmlFor="card-image-zoom"
                    className="w-14 shrink-0 text-xs font-medium text-[#CBD5E1]"
                  >
                    Zoom
                  </label>
                  <input
                    id="card-image-zoom"
                    type="range"
                    min={CARD_IMAGE_MIN_ZOOM}
                    max={CARD_IMAGE_MAX_ZOOM}
                    step={0.05}
                    value={zoom}
                    onChange={(e) => setZoom(Number(e.target.value))}
                    className="w-full accent-[#FACC15]"
                  />
                  <span className="font-mono w-11 shrink-0 text-right text-xs text-[#FACC15]">
                    {zoom.toFixed(1)}×
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs text-[#94A3B8]">Drag image or pick focal point:</span>
                  <div className="flex flex-wrap items-center gap-1">
                    {FOCAL_PRESETS.map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => {
                          setFocalX(preset.x);
                          setFocalY(preset.y);
                        }}
                        className="rounded border border-[#856414] bg-[#0B0F19] px-2.5 py-1 text-[11px] font-medium text-[#CBD5E1] hover:border-[#FACC15] hover:text-[#FACC15]"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            <div>
              <label
                htmlFor="card-image-url-input"
                className="block text-xs font-medium text-[#CBD5E1]"
              >
                Image URL (cropped visually to 5:3)
              </label>
              <input
                id="card-image-url-input"
                data-testid="card-image-url-input"
                type="url"
                value={urlInput}
                onChange={(e) => {
                  const next = e.target.value;
                  setUrlInput(next);
                  setError(null);
                  setUrlStatus(isSafeImageUrl(next) ? 'loading' : 'idle');
                }}
                placeholder="https://example.com/artwork.jpg"
                className="mt-1.5 w-full rounded border border-[#856414] bg-black px-3 py-2 text-sm text-[#F3F4F6] placeholder:text-[#64748B] focus:border-[#FACC15] focus:outline-none"
              />
              {trimmedUrl && !urlValid && (
                <p className="mt-1 text-xs text-[#FB923C]">
                  Only http:// and https:// URLs are supported.
                </p>
              )}
              {urlValid && urlStatus === 'error' && (
                <p className="mt-1 text-xs text-[#FB923C]">
                  Preview failed to load. Check the URL or verify the host allows embedding.
                </p>
              )}
            </div>

            <div className="relative aspect-[5/3] w-full overflow-hidden rounded border border-[#856414] bg-black">
              {urlValid ? (
                <img
                  src={trimmedUrl}
                  alt={`URL preview for ${entryTitle}`}
                  referrerPolicy="no-referrer"
                  onLoad={() => setUrlStatus('ok')}
                  onError={() => setUrlStatus('error')}
                  className="h-full w-full object-cover"
                  style={{ objectPosition: formatObjectPosition(focalX, focalY) }}
                />
              ) : (
                <div className="flex h-full items-center justify-center px-6 text-center text-xs text-[#94A3B8]">
                  Paste an image URL above to preview the 5:3 crop.
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex items-center gap-2">
                <label htmlFor="url-focal-x" className="w-16 shrink-0 text-xs text-[#CBD5E1]">
                  Crop X
                </label>
                <input
                  id="url-focal-x"
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(focalX)}
                  onChange={(e) => setFocalX(Number(e.target.value))}
                  className="w-full accent-[#FACC15]"
                />
                <span className="font-mono w-9 text-right text-xs text-[#FACC15]">
                  {Math.round(focalX)}%
                </span>
              </div>
              <div className="flex items-center gap-2">
                <label htmlFor="url-focal-y" className="w-16 shrink-0 text-xs text-[#CBD5E1]">
                  Crop Y
                </label>
                <input
                  id="url-focal-y"
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(focalY)}
                  onChange={(e) => setFocalY(Number(e.target.value))}
                  className="w-full accent-[#FACC15]"
                />
                <span className="font-mono w-9 text-right text-xs text-[#FACC15]">
                  {Math.round(focalY)}%
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1">
              {FOCAL_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setFocalX(preset.x);
                    setFocalY(preset.y);
                  }}
                  className="rounded border border-[#856414] bg-[#0B0F19] px-2.5 py-1 text-[11px] font-medium text-[#CBD5E1] hover:border-[#FACC15] hover:text-[#FACC15]"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {error && (
          <p role="alert" className="mt-3 text-xs font-medium text-[#FB923C]">
            {error}
          </p>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#856414]/50 pt-4">
          <div>
            {existingImage && (
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleRemove()}
                className="inline-flex items-center gap-1.5 rounded border border-[#856414] px-3 py-2 text-xs font-medium text-[#CBD5E1] hover:border-[#FB923C] hover:text-[#FB923C] disabled:opacity-50"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Remove Image</span>
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded border border-[#856414] bg-black px-4 py-2 text-xs font-medium text-[#CBD5E1] hover:border-[#FACC15] hover:text-[#FACC15]"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={saving}
              data-testid="card-image-save-btn"
              onClick={() => void handleSave()}
              className="rounded border border-[#FACC15] bg-[#1B2B5C] px-4 py-2 text-xs font-semibold text-[#FACC15] hover:bg-[#1E3A8A] disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Image'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
