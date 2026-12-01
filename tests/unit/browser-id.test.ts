import { describe, it, expect, beforeEach } from "vitest";

// Polyfill localStorage for jsdom under Node 26 (which ships without it
// enabled by default). Must be set up before importing the module under test.
class MemoryStorage {
  private store = new Map<string, string>();
  getItem(key: string): string | null {
    return this.store.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.store.set(key, value);
  }
  removeItem(key: string): void {
    this.store.delete(key);
  }
  clear(): void {
    this.store.clear();
  }
  get length(): number {
    return this.store.size;
  }
  key(i: number): string | null {
    return Array.from(this.store.keys())[i] ?? null;
  }
}
const g = globalThis as unknown as { localStorage: Storage; sessionStorage: Storage };
g.localStorage = new MemoryStorage() as unknown as Storage;
const session = new MemoryStorage();
g.sessionStorage = session as unknown as Storage;

const mod = await import("../../src/browser-id.js");
const { getBrowserId, _resetBrowserId } = mod;

describe("browserId", () => {
  beforeEach(() => {
    g.sessionStorage = session as unknown as Storage;
    _resetBrowserId();
    g.localStorage.clear();
  });

  it("stores the ID in sessionStorage, not localStorage", () => {
    const id = getBrowserId();
    expect(g.sessionStorage.getItem("vocadesk_browser_id")).toBe(id);
    expect(g.localStorage.getItem("vocadesk_browser_id")).toBeNull();
  });

  it("removes a legacy persistent ID from localStorage", () => {
    g.localStorage.setItem("vocadesk_browser_id", "legacy-id");
    const id = getBrowserId();
    expect(id).not.toBe("legacy-id");
    expect(g.localStorage.getItem("vocadesk_browser_id")).toBeNull();
  });

  it("falls back to a stable in-memory ID when sessionStorage throws", () => {
    const throwing = {
      getItem() { throw new Error("blocked"); },
      setItem() { throw new Error("blocked"); },
      removeItem() { throw new Error("blocked"); },
    };
    g.sessionStorage = throwing as unknown as Storage;
    const a = getBrowserId();
    const b = getBrowserId();
    expect(a).toMatch(/^[0-9a-f-]{36}$/);
    expect(a).toBe(b);
  });

  it("generates a UUID on first call", () => {
    const id = getBrowserId();
    expect(id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  });

  it("persists across calls", () => {
    const a = getBrowserId();
    const b = getBrowserId();
    expect(a).toBe(b);
  });

  it("generates a fresh ID after reset", () => {
    const a = getBrowserId();
    _resetBrowserId();
    const b = getBrowserId();
    expect(a).not.toBe(b);
  });
});
