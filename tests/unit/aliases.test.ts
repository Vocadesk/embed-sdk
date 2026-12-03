/**
 * Rename compatibility: the SDK is exposed as window.CallCat AND window.Vocadesk (same object),
 * both data-callcat-* and data-vocadesk-* attributes mount.
 * (The --vocadesk-* CSS-variable fallback needs a real browser: see tests/e2e/legacy.spec.ts.)
 */
import { describe, it, expect, beforeEach, vi } from "vitest";
const embeds: string[] = [];
const chats: string[] = [];
vi.mock("../../src/embed.js", () => ({
  Embed: class {
    constructor(deps: { options: { embedId: string } }) {
      embeds.push(deps.options.embedId);
    }
    destroy(): void {}
  },
}));
vi.mock("../../src/chat.js", () => ({
  ChatEmbed: class {
    constructor(deps: { options: { embedId: string } }) {
      chats.push(deps.options.embedId);
    }
    destroy(): void {}
  },
}));

const { autoBind } = await import("../../src/index");

beforeEach(() => {
  document.body.innerHTML = "";
  embeds.length = 0;
  chats.length = 0;
});

describe("global aliases", () => {
  it("window.Vocadesk is the same object as window.CallCat", () => {
    const w = window as unknown as { CallCat?: { mount: unknown }; Vocadesk?: unknown };
    expect(w.CallCat).toBeDefined();
    expect(w.Vocadesk).toBe(w.CallCat);
    expect(typeof w.CallCat?.mount).toBe("function");
  });
});

describe("attribute aliases", () => {
  it("mounts both data-callcat-embed and data-vocadesk-embed", () => {
    document.body.innerHTML =
      '<div data-callcat-embed="new_1"></div><div data-vocadesk-embed="old_1"></div>';
    autoBind();
    expect(embeds.sort()).toEqual(["new_1", "old_1"]);
  });

  it("mounts both data-callcat-chat and data-vocadesk-chat", () => {
    document.body.innerHTML =
      '<div data-callcat-chat="new_c"></div><div data-vocadesk-chat="old_c"></div>';
    autoBind();
    expect(chats.sort()).toEqual(["new_c", "old_c"]);
  });

  it("prefers the new attribute when an element carries both", () => {
    document.body.innerHTML = '<div data-callcat-embed="new" data-vocadesk-embed="old"></div>';
    autoBind();
    expect(embeds).toEqual(["new"]);
  });
});
