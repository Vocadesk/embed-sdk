// Per-tab-session UUID v4, kept in sessionStorage so the same tab looks the
// same to the embed-gateway across calls (and the token/release pair always
// carries the same ID).
//
// Used only by the gateway's concurrency check (one live call per
// (embedId, browserId)). sessionStorage rather than localStorage so we don't
// leave a persistent identifier on the visitor's device: it is cleared when
// the tab closes.

const STORAGE_KEY = "vocadesk_browser_id";

/** Fallback when sessionStorage is unavailable; stable for the page load. */
let memoryId: string | null = null;

function makeUuid(): string {
  // crypto.randomUUID is in our minimum support matrix (Chrome 88+, Safari
  // 14.1+, Firefox 76+). For Firefox 76 it landed in 95, so include a
  // small RFC4122-style fallback as a safety net.
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  // Fallback: 122 bits from crypto.getRandomValues, then formatted as v4.
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  bytes[6] = ((bytes[6] ?? 0) & 0x0f) | 0x40; // version 4
  bytes[8] = ((bytes[8] ?? 0) & 0x3f) | 0x80; // variant 10
  const hex: string[] = [];
  for (let i = 0; i < 16; i++) {
    hex.push((bytes[i] ?? 0).toString(16).padStart(2, "0"));
  }
  return (
    `${hex.slice(0, 4).join("")}-` +
    `${hex.slice(4, 6).join("")}-` +
    `${hex.slice(6, 8).join("")}-` +
    `${hex.slice(8, 10).join("")}-` +
    `${hex.slice(10, 16).join("")}`
  );
}

export function getBrowserId(): string {
  // Older SDK versions persisted this ID in localStorage; drop that copy.
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
  try {
    const existing = sessionStorage.getItem(STORAGE_KEY);
    if (existing && existing.length > 0) {
      return existing;
    }
    const fresh = memoryId ?? makeUuid();
    sessionStorage.setItem(STORAGE_KEY, fresh);
    return fresh;
  } catch {
    // sessionStorage can throw in sandboxed iframes / blocked-storage modes.
    // Fall back to an in-memory ID that is stable for the page load, so the
    // token request and the later release carry the same ID.
    memoryId ??= makeUuid();
    return memoryId;
  }
}

/** Test helper — never used in production. */
export function _resetBrowserId(): void {
  memoryId = null;
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
}
