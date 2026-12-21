import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  deleteCardImage,
  loadAllCardImages,
  putCardImage,
  type CardImageRecord,
} from '../utils/cardImageStore';
import { CardImageModal } from './CardImageModal';

export interface ResolvedCardImage {
  entryId: string;
  mode: 'blob' | 'url';
  src: string;
  focalX: number;
  focalY: number;
  updatedAt: string;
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
): ResolvedCardImage | null {
  if (record.mode === 'url' && record.url) {
    return {
      entryId: record.entryId,
      mode: 'url',
      src: record.url,
      focalX: record.focalX,
      focalY: record.focalY,
      updatedAt: record.updatedAt,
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
    };
  }
  return null;
}

export const CardImagesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [images, setImages] = useState<Map<string, ResolvedCardImage>>(() => new Map());
  const [storagePersistent, setStoragePersistent] = useState(true);
  const [editorTarget, setEditorTarget] = useState<EditorTarget | null>(null);
  const objectUrlsRef = useRef<Map<string, string>>(new Map());

  useEffect(() => {
    let cancelled = false;
    loadAllCardImages().then(({ records, persistent }) => {
      if (cancelled) return;
      setStoragePersistent(persistent);
      const resolved = new Map<string, ResolvedCardImage>();
      for (const [id, rec] of records.entries()) {
        const entry = resolveRecord(rec, objectUrlsRef.current);
        if (entry) resolved.set(id, entry);
      }
      setImages(resolved);
    });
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

  const saveBlobImage = useCallback(
    async (entryId: string, blob: Blob, focalX: number, focalY: number) => {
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

      const previousUrl = objectUrlsRef.current.get(entryId);
      if (previousUrl) {
        URL.revokeObjectURL(previousUrl);
        objectUrlsRef.current.delete(entryId);
      }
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
        });
        return next;
      });
    },
    []
  );

  const saveUrlImage = useCallback(
    async (entryId: string, url: string, focalX: number, focalY: number) => {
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

      const previousUrl = objectUrlsRef.current.get(entryId);
      if (previousUrl) {
        URL.revokeObjectURL(previousUrl);
        objectUrlsRef.current.delete(entryId);
      }

      setImages((prev) => {
        const next = new Map(prev);
        next.set(entryId, {
          entryId,
          mode: 'url',
          src: url,
          focalX,
          focalY,
          updatedAt: record.updatedAt,
        });
        return next;
      });
    },
    []
  );

  const removeImage = useCallback(async (entryId: string) => {
    await deleteCardImage(entryId);
    const previousUrl = objectUrlsRef.current.get(entryId);
    if (previousUrl) {
      URL.revokeObjectURL(previousUrl);
      objectUrlsRef.current.delete(entryId);
    }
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
