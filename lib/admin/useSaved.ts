"use client";

import { useCallback, useEffect, useState } from "react";

/** State kept in this browser only, keyed by item id. */
export function useSaved<T extends object>(key: string) {
  const [saved, setSaved] = useState<Record<string, T>>({});
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    try {
      const value = JSON.parse(localStorage.getItem(key) ?? "{}");
      // Read after mount so the server and first browser render match.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (value && typeof value === "object") setSaved(value);
    } catch {
      setFailed(true);
    }
  }, [key]);

  const update = useCallback(
    (id: string, patch: Partial<T>) => {
      setSaved((current) => {
        const next = { ...current, [id]: { ...current[id], ...patch } as T };
        try {
          localStorage.setItem(key, JSON.stringify(next));
        } catch {
          setFailed(true);
        }
        return next;
      });
    },
    [key],
  );

  return { saved, update, failed };
}
