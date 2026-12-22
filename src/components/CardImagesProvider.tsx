import React, { createContext, lazy, Suspense, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  deleteCardImage,
  loadAllCardImages,
  putCardImage,
  type CardImageRecord,
} from '../utils/cardImageStore';
import {
  deleteFromDevFolder,
  fetchDevFolderImages,
  getFolderEndpointUnavailableReason,
  mergeFolderAndIndexedDbImages,
  resolveBundledFolderImages,
  saveBlobToDevFolder,
  saveUrlToDevFolder,
  type FolderCardImage,
} from '../utils/cardImageFolder';

const CardImageModal = lazy(() =>
  import('./CardImageModal').then((m) => ({ default: m.CardImageModal }))
);

export interface ResolvedCardImage {
  entryId: string;
  mode: 'blob' | 'url';
  src: string;
  focalX: number;
  focalY: number;
  updatedAt: string;
  source?: 'folder' | 'indexeddb';
}

interface EditorTarget {
  entryId: string;
  title: string;
}

interface CardImagesContextValue {
  getImage: (entryId: string) => ResolvedCardImage | null;
  openImageEditor: (entryId: string, title: string) => void;
  removeImage: (entryId: string) => Promise<void>;
  rekeyImage: (oldEntryId: string, newEntryId: string) => Promise<void>;
  storagePersistent: boolean;
}

const CardImagesContext = createContext<CardImagesContextValue>({
  getImage: () => null,
  openImageEditor: () => {},
  removeImage: async () => {},
  rekeyImage: async () => {},
  storagePersistent: true,
});

function resolveRecord(
  record: CardImageRecord,
  objectUrlMap: Map<string, string>
): FolderCardImage | null {
  if (record.mode === 'url' && record.url) {
    return {
      entryId: record.entryId,
      mode: 'url',
      src: record.url,
      focalX: record.focalX,
      focalY: record.focalY,
      updatedAt: record.updatedAt,
      source: 'indexeddb',
    };
  }
  if (record.mode === 'blob' && record.blob) {
    let objectUrl = objectUrlMap.get(record.entryId);
    if (!objectUrl) {
      objectUrl = URL.createObjectURL(record.blob);
      objectUrlMap.set(record.entryId, objectUrl);
    }
    return {
      entryId: record.entryId,
      mode: 'blob',
      src: objectUrl,
      focalX: record.focalX,
      focalY: record.focalY,
      updatedAt: record.updatedAt,
      source: 'indexeddb',
    };
  }
  return null;
}

export interface CardImagesProviderProps {
  children: React.ReactNode;
  onNotice?: (message: string, sticky?: boolean) => void;
}

export const CardImagesProvider: React.FC<CardImagesProviderProps> = ({ children, onNotice }) => {
  const [images, setImages] = useState<Map<string, ResolvedCardImage>>(
    () => resolveBundledFolderImages()
  );
  const [storagePersistent, setStoragePersistent] = useState(true);
  const [editorTarget, setEditorTarget] = useState<EditorTarget | null>(null);
  const objectUrlsRef = useRef<Map<string, string>>(new Map());
  const sessionMutatedIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    let cancelled = false;
    const bundled = resolveBundledFolderImages();

    Promise.all([fetchDevFolderImages(), loadAllCardImages()]).then(
      ([devFolder, idbResult]) => {
        if (cancelled) return;
        const folderMap = devFolder ?? bundled;
        const idbMap = new Map<string, FolderCardImage>();
        for (const [id, rec] of idbResult.records.entries()) {
          const entry = resolveRecord(rec, objectUrlsRef.current);
          if (entry) idbMap.set(id, entry);
        }
        const merged = mergeFolderAndIndexedDbImages(folderMap, idbMap);
        setStoragePersistent(devFolder !== null || idbResult.persistent);
        setImages((prev) => {
          if (sessionMutatedIdsRef.current.size === 0) {
            return merged;
          }
          const next = new Map<string, ResolvedCardImage>(merged);
          for (const entryId of sessionMutatedIdsRef.current) {
            const current = prev.get(entryId);
            if (current) {
              next.set(entryId, current);
            } else {
              next.delete(entryId);
            }
          }
          return next;
        });
      }
    );

    const urlsMap = objectUrlsRef.current;
    return () => {
      cancelled = true;
      for (const url of urlsMap.values()) {
        URL.revokeObjectURL(url);
      }
      urlsMap.clear();
    };
  }, []);

  const getImage = useCallback(
    (entryId: string): ResolvedCardImage | null => images.get(entryId) ?? null,
    [images]
  );

  const openImageEditor = useCallback((entryId: string, title: string) => {
    setEditorTarget({ entryId, title });
  }, []);

  const revokeObjectUrl = (entryId: string) => {
    const previousUrl = objectUrlsRef.current.get(entryId);
    if (previousUrl) {
      URL.revokeObjectURL(previousUrl);
      objectUrlsRef.current.delete(entryId);
    }
  };

  const saveBlobImage = useCallback(
    async (entryId: string, blob: Blob, focalX: number, focalY: number) => {
      sessionMutatedIdsRef.current.add(entryId);
      const folderResult = await saveBlobToDevFolder(entryId, blob, focalX, focalY);
      if (folderResult.saved && folderResult.src) {
        const updatedAt = folderResult.updatedAt ?? new Date().toISOString();
        await putCardImage({
          entryId,
          mode: 'blob',
          blob,
          focalX,
          focalY,
          updatedAt,
        });
        revokeObjectUrl(entryId);
        setStoragePersistent(true);
        setImages((prev) => {
          const next = new Map(prev);
          next.set(entryId, {
            entryId,
            mode: 'blob',
            src: folderResult.src!,
            focalX,
            focalY,
            updatedAt,
            source: 'folder',
          });
          return next;
        });
        onNotice?.('Saved image to src/data/images (mirrored in browser storage).', false);
        return;
      }

      const record: CardImageRecord = {
        entryId,
        mode: 'blob',
        blob,
        focalX,
        focalY,
        updatedAt: new Date().toISOString(),
      };
      const { persisted } = await putCardImage(record);
      setStoragePersistent(persisted);

      revokeObjectUrl(entryId);
      const nextUrl = URL.createObjectURL(blob);
      objectUrlsRef.current.set(entryId, nextUrl);

      setImages((prev) => {
        const next = new Map(prev);
        next.set(entryId, {
          entryId,
          mode: 'blob',
          src: nextUrl,
          focalX,
          focalY,
          updatedAt: record.updatedAt,
          source: 'indexeddb',
        });
        return next;
      });

      const folderFailed = folderResult.reason === 'http' || folderResult.reason === 'network';
      const unavailableReason =
        folderResult.reason === 'disabled' ? getFolderEndpointUnavailableReason() : null;
      if (folderFailed || unavailableReason) {
        const detail = folderFailed ? folderResult.error || 'server error' : unavailableReason!;
        onNotice?.(
          persisted
            ? `Could not save image to src/data/images (${detail}); kept in this browser only.`
            : `Could not save image to src/data/images (${detail}) or browser storage; it will only remain for this session.`,
          true
        );
      } else if (!persisted) {
        onNotice?.(
          'Browser storage is unavailable; this image will only remain for this session.',
          true
        );
      }
    },
    [onNotice]
  );

  const saveUrlImage = useCallback(
    async (entryId: string, url: string, focalX: number, focalY: number) => {
      sessionMutatedIdsRef.current.add(entryId);
      const folderResult = await saveUrlToDevFolder(entryId, url, focalX, focalY);
      if (folderResult.saved) {
        const updatedAt = folderResult.updatedAt ?? new Date().toISOString();
        await putCardImage({
          entryId,
          mode: 'url',
          url: url.trim(),
          focalX,
          focalY,
          updatedAt,
        });
        revokeObjectUrl(entryId);
        setStoragePersistent(true);
        setImages((prev) => {
          const next = new Map(prev);
          next.set(entryId, {
            entryId,
            mode: 'url',
            src: url.trim(),
            focalX,
            focalY,
            updatedAt,
            source: 'folder',
          });
          return next;
        });
        onNotice?.('Saved image URL to src/data/images (mirrored in browser storage).', false);
        return;
      }

      const record: CardImageRecord = {
        entryId,
        mode: 'url',
        url,
        focalX,
        focalY,
        updatedAt: new Date().toISOString(),
      };
      const { persisted } = await putCardImage(record);
      setStoragePersistent(persisted);

      revokeObjectUrl(entryId);

      setImages((prev) => {
        const next = new Map(prev);
        next.set(entryId, {
          entryId,
          mode: 'url',
          src: url,
          focalX,
          focalY,
          updatedAt: record.updatedAt,
          source: 'indexeddb',
        });
        return next;
      });

      const folderFailed = folderResult.reason === 'http' || folderResult.reason === 'network';
      const unavailableReason =
        folderResult.reason === 'disabled' ? getFolderEndpointUnavailableReason() : null;
      if (folderFailed || unavailableReason) {
        const detail = folderFailed ? folderResult.error || 'server error' : unavailableReason!;
        onNotice?.(
          persisted
            ? `Could not save image URL to src/data/images (${detail}); kept in this browser only.`
            : `Could not save image URL to src/data/images (${detail}) or browser storage; it will only remain for this session.`,
          true
        );
      } else if (!persisted) {
        onNotice?.(
          'Browser storage is unavailable; this image URL will only remain for this session.',
          true
        );
      }
    },
    [onNotice]
  );

  const removeImage = useCallback(
    async (entryId: string) => {
      sessionMutatedIdsRef.current.add(entryId);
      const [folderResult] = await Promise.all([
        deleteFromDevFolder(entryId),
        deleteCardImage(entryId),
      ]);
      revokeObjectUrl(entryId);
      setImages((prev) => {
        if (!prev.has(entryId)) return prev;
        const next = new Map(prev);
        next.delete(entryId);
        return next;
      });
      const folderFailed = folderResult.reason === 'http' || folderResult.reason === 'network';
      const unavailableReason =
        folderResult.reason === 'disabled' ? getFolderEndpointUnavailableReason() : null;
      if (folderFailed || unavailableReason) {
        const detail = folderFailed ? folderResult.error || 'server error' : unavailableReason!;
        onNotice?.(`Could not remove image from src/data/images (${detail}).`, true);
      }
    },
    [onNotice]
  );

  const rekeyImage = useCallback(
    async (oldEntryId: string, newEntryId: string) => {
      if (!oldEntryId || !newEntryId || oldEntryId === newEntryId) return;
      const existing = images.get(oldEntryId);
      if (!existing) return;
      try {
        if (existing.mode === 'url') {
          await saveUrlImage(newEntryId, existing.src, existing.focalX, existing.focalY);
          await removeImage(oldEntryId);
          return;
        }
        const response = await fetch(existing.src);
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        const blob = await response.blob();
        await saveBlobImage(newEntryId, blob, existing.focalX, existing.focalY);
        await removeImage(oldEntryId);
      } catch {
        onNotice?.(
          `Could not move the image from "${oldEntryId}" to "${newEntryId}". You may need to re-attach it.`,
          true
        );
      }
    },
    [images, onNotice, removeImage, saveBlobImage, saveUrlImage]
  );

  const value = useMemo<CardImagesContextValue>(
    () => ({
      getImage,
      openImageEditor,
      removeImage,
      rekeyImage,
      storagePersistent,
    }),
    [getImage, openImageEditor, removeImage, rekeyImage, storagePersistent]
  );

  return (
    <CardImagesContext.Provider value={value}>
      {children}
      {editorTarget !== null && (
        <Suspense fallback={null}>
          <CardImageModal
            isOpen
            entryId={editorTarget.entryId}
            entryTitle={editorTarget.title}
            existingImage={getImage(editorTarget.entryId)}
            onClose={() => setEditorTarget(null)}
            onSaveBlob={saveBlobImage}
            onSaveUrl={saveUrlImage}
            onRemove={removeImage}
          />
        </Suspense>
      )}
    </CardImagesContext.Provider>
  );
};

export function useCardImages(): CardImagesContextValue {
  return useContext(CardImagesContext);
}
