import { useCallback, useEffect, useState } from 'react';

/** Transient notices auto-dismiss; sticky notices stay until dismissed. */
export interface NoticeState {
  message: string;
  sticky: boolean;
}

const TRANSIENT_NOTICE_MS = 8000;

export function useCodexNotices() {
  const [notice, setNotice] = useState<NoticeState | null>(null);

  const setTransientNotice = useCallback((message: string) => {
    setNotice({ message, sticky: false });
  }, []);

  const setStickyNotice = useCallback((message: string) => {
    setNotice({ message, sticky: true });
  }, []);

  const dismissNotice = useCallback(() => {
    setNotice(null);
  }, []);

  useEffect(() => {
    if (!notice || notice.sticky) return;
    const timer = setTimeout(() => setNotice(null), TRANSIENT_NOTICE_MS);
    return () => clearTimeout(timer);
  }, [notice]);

  return {
    notice,
    setTransientNotice,
    setStickyNotice,
    dismissNotice,
  };
}
