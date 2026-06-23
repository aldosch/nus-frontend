"use client";

import type { UseEveAgentSnapshot } from "eve/react";
import { useCallback, useState } from "react";

/** The resumable session cursor exposed by useEveAgent (sessionId, token, streamIndex). */
type EveSession = UseEveAgentSnapshot<unknown>["session"];

const STORAGE_KEY = "nus-eve-session";

function readSession(): EveSession | undefined {
  if (typeof window === "undefined") {
    return undefined;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as EveSession) : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Persists the eve session cursor to localStorage so the conversation resumes
 * after a reload. Returns the initial session (read once) and a setter to wire
 * into useEveAgent's onSessionChange.
 */
export function useResumableSession(): [
  EveSession | undefined,
  (session: EveSession) => void,
] {
  const [initialSession] = useState<EveSession | undefined>(readSession);

  const persist = useCallback((session: EveSession) => {
    if (typeof window === "undefined") {
      return;
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    } catch {
      // Ignore storage errors (private mode, quota).
    }
  }, []);

  return [initialSession, persist];
}
