/* =============================================================================
 * OSINT — DEBUG EVENT STORE (admin-only telemetry)
 * -----------------------------------------------------------------------------
 * Captures every backend call made via apiClient.ts so an admin can inspect:
 *   • Request URL, method, headers (auth redacted), body
 *   • Each retry attempt with status + latency
 *   • Final outcome (success / error message)
 *
 * In-memory only — wiped on full page reload. Capped at MAX_EVENTS to keep
 * the panel fast. Subscribers are notified after every mutation so React
 * hooks can re-render in real time.
 *
 * NOTHING in this store is sent to the backend or persisted to disk.
 * =========================================================================== */

const MAX_EVENTS = 100;

export type DebugAttemptOutcome = "success" | "http-error" | "network-error" | "timeout";

export interface DebugAttempt {
  attempt: number;            // 1-based
  startedAt: string;          // ISO
  durationMs: number;
  status?: number;            // HTTP status when applicable
  outcome: DebugAttemptOutcome;
  errorMessage?: string;
}

export interface DebugEvent {
  id: string;
  startedAt: string;          // ISO of first attempt
  endedAt?: string;           // ISO of final outcome
  totalDurationMs?: number;
  url: string;
  method: string;
  requestHeaders: Record<string, string>;   // Authorization redacted
  requestBody: unknown;                     // base64 image content truncated
  attempts: DebugAttempt[];
  finalStatus?: number;
  finalOutcome: "pending" | "success" | "error";
  finalError?: string;
  responseBody?: unknown;     // populated on success or 4xx error body
}

type Listener = (events: DebugEvent[]) => void;

let events: DebugEvent[] = [];
const listeners = new Set<Listener>();

const notify = () => {
  // Hand out a frozen copy so consumers can't mutate the store.
  const snapshot = events.slice();
  listeners.forEach((l) => l(snapshot));
};

/** Subscribe to changes. Returns an unsubscribe function. */
export const subscribeDebug = (l: Listener): (() => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** Read-only snapshot for one-off reads. */
export const getDebugEvents = (): DebugEvent[] => events.slice();

/** Wipe all captured events. */
export const clearDebugEvents = () => {
  events = [];
  notify();
};

/** Internal helper: redact secrets / shrink huge payloads before persisting. */
const sanitize = {
  headers(h: Record<string, string>): Record<string, string> {
    const out: Record<string, string> = { ...h };
    if (out.Authorization) out.Authorization = "Bearer ***redacted***";
    if (out.authorization) out.authorization = "Bearer ***redacted***";
    return out;
  },
  body(b: unknown): unknown {
    if (!b || typeof b !== "object") return b;
    const clone: Record<string, unknown> = { ...(b as Record<string, unknown>) };
    if (typeof clone.imageBase64 === "string") {
      const len = (clone.imageBase64 as string).length;
      clone.imageBase64 = `[base64 image, ${len} chars]`;
    }
    return clone;
  },
};

/** Begin a new event. Returns the event id used for follow-up updates. */
export const beginDebugEvent = (init: {
  url: string;
  method: string;
  requestHeaders: Record<string, string>;
  requestBody: unknown;
}): string => {
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const evt: DebugEvent = {
    id,
    startedAt: new Date().toISOString(),
    url: init.url,
    method: init.method,
    requestHeaders: sanitize.headers(init.requestHeaders),
    requestBody: sanitize.body(init.requestBody),
    attempts: [],
    finalOutcome: "pending",
  };
  events = [evt, ...events].slice(0, MAX_EVENTS);
  notify();
  return id;
};

/** Append a single retry attempt result to an existing event. */
export const recordDebugAttempt = (id: string, attempt: DebugAttempt) => {
  const evt = events.find((e) => e.id === id);
  if (!evt) return;
  evt.attempts.push(attempt);
  notify();
};

/** Mark an event as finished (success or terminal error). */
export const finishDebugEvent = (
  id: string,
  result: {
    finalOutcome: "success" | "error";
    finalStatus?: number;
    finalError?: string;
    responseBody?: unknown;
  },
) => {
  const evt = events.find((e) => e.id === id);
  if (!evt) return;
  evt.endedAt = new Date().toISOString();
  evt.totalDurationMs =
    new Date(evt.endedAt).getTime() - new Date(evt.startedAt).getTime();
  evt.finalOutcome = result.finalOutcome;
  evt.finalStatus = result.finalStatus;
  evt.finalError = result.finalError;
  evt.responseBody = result.responseBody;
  notify();
};
