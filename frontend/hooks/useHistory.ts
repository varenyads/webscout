"use client";

import { useCallback, useEffect, useState } from "react";
import { clearHistory, getHistory, removeHistoryEntry, saveHistoryEntry } from "@/lib/storage";
import type { HistoryEntry } from "@/lib/types";

export function useHistory(): {
  entries: HistoryEntry[];
  ready: boolean;
  add: (entry: HistoryEntry) => void;
  remove: (id: string) => void;
  clear: () => void;
} {
  const [entries, setEntries] = useState<HistoryEntry[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setEntries(getHistory());
    setReady(true);
    const onStorage = (event: StorageEvent): void => {
      if (event.key === null || event.key.includes("webscout")) setEntries(getHistory());
    };
    const onNewEntry = (): void => {
      setEntries(getHistory());
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener("webscout:history", onNewEntry);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("webscout:history", onNewEntry);
    };
  }, []);

  const add = useCallback((entry: HistoryEntry) => setEntries(saveHistoryEntry(entry)), []);
  const remove = useCallback((id: string) => setEntries(removeHistoryEntry(id)), []);
  const clear = useCallback(() => {
    clearHistory();
    setEntries([]);
  }, []);

  return { entries, ready, add, remove, clear };
}
