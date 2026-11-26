"use client";

import {
  createContext,
  createElement,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { ApiRequestError, runResearch } from "@/lib/api";
import { createId, saveHistoryEntry } from "@/lib/storage";
import type {
  HistoryEntry,
  ResearchRequest,
  ResearchResponse,
  ResearchStage,
  ResearchStatus,
} from "@/lib/types";

interface ResearchContextValue {
  status: ResearchStatus;
  stage: ResearchStage;
  query: string;
  urls: string[];
  result: ResearchResponse | null;
  error: string | null;
  run: (input: ResearchRequest) => Promise<void>;
  cancel: () => void;
  openFromHistory: (entry: HistoryEntry) => void;
  reset: () => void;
}

const ResearchContext = createContext<ResearchContextValue | null>(null);

const STAGES: ResearchStage[] = ["navigating", "extracting", "analysing", "compiling"];

export function ResearchProvider({ children }: { children: ReactNode }): React.JSX.Element {
  const [status, setStatus] = useState<ResearchStatus>("idle");
  const [stage, setStage] = useState<ResearchStage>("idle");
  const [query, setQuery] = useState("");
  const [urls, setUrls] = useState<string[]>([]);
  const [result, setResult] = useState<ResearchResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const run = useCallback(
    async (input: ResearchRequest) => {
      abortRef.current?.abort();
      stopTimer();
      const controller = new AbortController();
      abortRef.current = controller;

      setQuery(input.query);
      setUrls(input.urls);
      setResult(null);
      setError(null);
      setStage("navigating");
      setStatus("loading");

      // The API returns once at the end, so stages cycle on an indeterminate
      // timer. No fake percentages are ever displayed.
      let index = 0;
      timerRef.current = setInterval(() => {
        index = Math.min(index + 1, STAGES.length - 1);
        setStage(STAGES[index] ?? "compiling");
      }, 950);

      try {
        const response = await runResearch(input, controller.signal);
        stopTimer();
        setStage("compiling");
        setResult(response);
        setStatus("success");

        const entry: HistoryEntry = {
          id: createId(),
          query: input.query,
          urls: input.urls,
          result: response,
          createdAt: Date.now(),
          demo: response.demo,
        };
        saveHistoryEntry(entry);
        window.dispatchEvent(new CustomEvent<HistoryEntry>("webscout:history", { detail: entry }));
      } catch (caught) {
        stopTimer();
        setStage("idle");
        if (caught instanceof Error && caught.name === "AbortError") {
          setError("Research cancelled.");
        } else if (caught instanceof ApiRequestError) {
          setError(caught.message);
        } else {
          setError("Something went wrong. Please try again.");
        }
        setStatus("error");
      } finally {
        abortRef.current = null;
      }
    },
    [stopTimer],
  );

  const cancel = useCallback(() => {
    abortRef.current?.abort();
    stopTimer();
    setStage("idle");
    setStatus("error");
    setError("Research cancelled.");
  }, [stopTimer]);

  const openFromHistory = useCallback(
    (entry: HistoryEntry) => {
      abortRef.current?.abort();
      stopTimer();
      setQuery(entry.query);
      setUrls(entry.urls);
      setResult({ ...entry.result, demo: entry.demo });
      setError(null);
      setStage("idle");
      setStatus("success");
    },
    [stopTimer],
  );

  const reset = useCallback(() => {
    abortRef.current?.abort();
    stopTimer();
    setStatus("idle");
    setStage("idle");
    setQuery("");
    setUrls([]);
    setResult(null);
    setError(null);
  }, [stopTimer]);

  const value = useMemo<ResearchContextValue>(
    () => ({ status, stage, query, urls, result, error, run, cancel, openFromHistory, reset }),
    [status, stage, query, urls, result, error, run, cancel, openFromHistory, reset],
  );

  return createElement(ResearchContext.Provider, { value }, children);
}

export function useResearch(): ResearchContextValue {
  const context = useContext(ResearchContext);
  if (!context) throw new Error("useResearch must be used inside ResearchProvider");
  return context;
}
