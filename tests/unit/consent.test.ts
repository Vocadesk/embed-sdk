import { describe, it, expect, vi } from "vitest";
import {
  CHAT_NOTICE_TEXT,
  VOICE_NOTICE_TEXT,
  createConsent,
  safeHttpUrl,
} from "../../src/ui/consent.js";

function buttons(root: HTMLElement): HTMLButtonElement[] {
  return Array.from(root.querySelectorAll("button"));
}

describe("pre-call notice", () => {
  it("uses the agreed notice wording", () => {
    expect(VOICE_NOTICE_TEXT).toBe(
      "You're about to talk to an AI assistant. This call may be recorded and transcribed.",
    );
    expect(CHAT_NOTICE_TEXT).toMatch(/^You're chatting with an AI assistant\./);
  });

  it("renders text + Cancel / Start buttons and no link when privacyUrl is unset", () => {
    const c = createConsent({
      text: VOICE_NOTICE_TEXT,
      startLabel: "Start call",
      onAccept: () => undefined,
      onCancel: () => undefined,
    });
    expect(c.root.textContent).toContain(VOICE_NOTICE_TEXT);
    expect(buttons(c.root).map((b) => b.textContent)).toEqual(["Cancel", "Start call"]);
    expect(c.root.querySelector("a")).toBeNull();
  });

  it("renders a Privacy link that opens in a new tab", () => {
    const c = createConsent({
      text: VOICE_NOTICE_TEXT,
      startLabel: "Start call",
      privacyUrl: "https://example.com/privacy",
      onAccept: () => undefined,
      onCancel: () => undefined,
    });
    const a = c.root.querySelector("a");
    expect(a?.textContent).toBe("Privacy");
    expect(a?.getAttribute("href")).toBe("https://example.com/privacy");
    expect(a?.target).toBe("_blank");
    expect(a?.rel).toBe("noopener noreferrer");
  });

  it("wires Start / Cancel / Escape", () => {
    const onAccept = vi.fn();
    const onCancel = vi.fn();
    const c = createConsent({ text: "x", startLabel: "Start chat", onAccept, onCancel });
    const [cancel, start] = buttons(c.root);
    start?.click();
    expect(onAccept).toHaveBeenCalledTimes(1);
    cancel?.click();
    c.root.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    expect(onCancel).toHaveBeenCalledTimes(2);
  });

  it("only links http(s) URLs", () => {
    expect(safeHttpUrl(undefined)).toBeNull();
    expect(safeHttpUrl("javascript:alert(1)")).toBeNull();
    expect(safeHttpUrl("data:text/html,hi")).toBeNull();
    expect(safeHttpUrl("https://example.com/p")).toBe("https://example.com/p");
  });
});
