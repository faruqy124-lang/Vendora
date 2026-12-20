import { useEffect, useRef } from "react";

const AUTO_DISMISS_MS = 5000;

export default function useAutoDismissNotice(notice, dismiss) {
  const dismissRef = useRef(dismiss);

  useEffect(() => {
    dismissRef.current = dismiss;
  }, [dismiss]);

  useEffect(() => {
    if (!notice || notice.closing) return undefined;

    const timer = window.setTimeout(() => dismissRef.current(), AUTO_DISMISS_MS);
    return () => window.clearTimeout(timer);
  }, [notice]);
}
