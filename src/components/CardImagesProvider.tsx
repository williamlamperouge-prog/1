import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  deleteCardImage,
  loadAllCardImages,
  putCardImage,
  type CardImageRecord,
} from '../utils/cardImageStore';
import {
  deleteFromDevFolder,
  fetchDevFolderImages,
  mergeFolderAndIndexedDbImages,
  resolveBundledFolderImages,
  saveBlobToDevFolder,
  saveUrlToDevFolder,
  type FolderCardImage,
} from '../utils/cardImageFolder';
import { CardImageModal } from './CardImageModal';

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
  storagePersistent: boolean;
}

const CardImagesContext = createContext<CardImagesContextValue>({
  getImage: () => null,
  openImageEditor: () => {},
  removeImage: async () => {},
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

export const CardImagesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [images, setImages] = useState<Map<string, ResolvedCardImage>>(
    () => resolveBundledFolderImages()
  );
  const [storagePersistent, setStoragePersistent] = useState(true);
  const [editorTarget, setEditorTarget] = useState<EditorTarget | null>(null);
  const objectUrlsRef = useRef<Map<string, string>>(new Map());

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
        setImages(merged);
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
      const folderResult = await saveBlobToDevFolder(entryId, blob, focalX, focalY);
      if (folderResult.saved && folderResult.src) {
        await deleteCardImage(entryId);
        revokeObjectUrl(entryId);
        setStoragePersistent(true);
        const updatedAt = folderResult.updatedAt ?? new Date().toISOString();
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
    },
    []
  );

  const saveUrlImage = useCallback(
    async (entryId: string, url: string, focalX: number, focalY: number) => {
      const folderResult = await saveUrlToDevFolder(entryId, url, focalX, focalY);
      if (folderResult.saved) {
        await deleteCardImage(entryId);
        revokeObjectUrl(entryId);
        setStoragePersistent(true);
        const updatedAt = folderResult.updatedAt ?? new Date().toISOString();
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
    },
    []
  );

  const removeImage = useCallback(async (entryId: string) => {
    await Promise.all([deleteFromDevFolder(entryId), deleteCardImage(entryId)]);
    revokeObjectUrl(entryId);
    setImages((prev) => {
      if (!prev.has(entryId)) return prev;
      const next = new Map(prev);
      next.delete(entryId);
      return next;
    });
  }, []);

  const value = useMemo<CardImagesContextValue>(
    () => ({
      getImage,
      openImageEditor,
      removeImage,
      storagePersistent,
    }),
    [getImage, openImageEditor, removeImage, storagePersistent]
  );

  return (
    <CardImagesContext.Provider value={value}>
      {children}
      <CardImageModal
        isOpen={editorTarget !== null}
        entryId={editorTarget?.entryId ?? ''}
        entryTitle={editorTarget?.title ?? ''}
        existingImage={editorTarget ? getImage(editorTarget.entryId) : null}
        onClose={() => setEditorTarget(null)}
        onSaveBlob={saveBlobImage}
        onSaveUrl={saveUrlImage}
        onRemove={removeImage}
      />
    </CardImagesContext.Provider>
  );
};

export function useCardImages(): CardImagesContextValue {
  return useContext(CardImagesContext);
}
