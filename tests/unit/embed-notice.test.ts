/**
 * The pre-call AI/recording notice must be shown before the microphone is
 * requested: getUserMedia only runs after the visitor presses "Start call".
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import type { RenderHandlers } from "../../src/ui/render.js";

const captured: { handlers?: RenderHandlers; privacyUrl?: string; states: string[] } = {
  states: [],
};

vi.mock("../../src/ui/render.js", () => ({
  mountShadow: (_host: HTMLElement, handlers: RenderHandlers, _label: string, privacyUrl?: string) => {
    captured.handlers = handlers;
    captured.privacyUrl = privacyUrl;
    return {
      setState: (s: string) => captured.states.push(s),
      setLabel: () => undefined,
      setMeter: () => undefined,
      setTimer: () => undefined,
      destroy: () => undefined,
    };
  },
}));

const { Embed } = await import("../../src/embed.js");

function deny(): Promise<MediaStream> {
  const err = new Error("denied");
  err.name = "NotAllowedError";
  return Promise.reject(err);
}

describe("Embed pre-call notice", () => {
  let getUserMedia: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    captured.handlers = undefined;
    captured.states = [];
    document.body.innerHTML = "";
    // Deny the mic so startCall stops before any network call.
    getUserMedia = vi.fn(deny);
    Object.defineProperty(navigator, "mediaDevices", {
      value: { getUserMedia },
      configurable: true,
    });
  });

  function mount(privacyUrl?: string) {
    const host = document.createElement("div");
    document.body.appendChild(host);
    return new Embed({ host, options: { embedId: "emb_x", ...(privacyUrl ? { privacyUrl } : {}) } });
  }

  it("click shows the notice and does not touch the microphone", async () => {
    const embed = mount();
    captured.handlers?.onActivate();
    await Promise.resolve();
    expect(captured.states).toEqual(["notice"]);
    expect(getUserMedia).not.toHaveBeenCalled();
    embed.destroy();
  });

  it("Start call requests the microphone", async () => {
    const embed = mount();
    captured.handlers?.onActivate();
    captured.handlers?.onAccept();
    await vi.waitFor(() => expect(captured.states).toContain("mic_denied"));
    expect(getUserMedia).toHaveBeenCalledTimes(1);
    expect(captured.states.slice(0, 2)).toEqual(["notice", "requesting_mic"]);
    embed.destroy();
  });

  it("Cancel returns to idle without requesting the microphone", () => {
    const embed = mount();
    captured.handlers?.onActivate();
    captured.handlers?.onCancel();
    expect(captured.states).toEqual(["notice", "idle"]);
    expect(getUserMedia).not.toHaveBeenCalled();
    embed.destroy();
  });

  it("passes the privacy URL through to the renderer", () => {
    const embed = mount("https://example.com/privacy");
    expect(captured.privacyUrl).toBe("https://example.com/privacy");
    embed.destroy();
  });
});
