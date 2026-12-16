import { afterEach, describe, expect, it, vi } from "vitest";
import { dirFor, errorText, pickLang, resolveLang, stringsFor, type Lang } from "../../src/i18n";
import { mountShadow } from "../../src/ui/render";
import { mountChatShadow } from "../../src/ui/render-chat";
import { requestToken } from "../../src/api";

const LANGS: Lang[] = ["en", "he", "fr", "es", "it", "pt", "zh-Hans", "zh-Hant", "ru"];

/** The widget uses a closed shadow root; capture it so tests can look inside. */
function captureShadow(): { root: () => ShadowRoot } {
  let captured: ShadowRoot | null = null;
  const orig = HTMLElement.prototype.attachShadow;
  vi.spyOn(HTMLElement.prototype, "attachShadow").mockImplementation(function (this: HTMLElement, init) {
    const sr = orig.call(this, { ...init, mode: "open" });
    captured = sr;
    return sr;
  });
  return { root: () => captured as unknown as ShadowRoot };
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("string table", () => {
  it.each(LANGS)("%s has every key, none empty", (l) => {
    const en = stringsFor("en");
    const got = stringsFor(l);
    expect(Object.keys(got).sort()).toEqual(Object.keys(en).sort());
    for (const v of Object.values(got)) expect(v.length).toBeGreaterThan(0);
  });

  it.each(LANGS.filter((l) => l !== "en"))("%s is translated, not copied from English", (l) => {
    const en = stringsFor("en");
    const got = stringsFor(l);
    for (const k of ["startCall", "connecting", "ended", "send", "closeChat"] as const) {
      expect(got[k]).not.toBe(en[k]);
    }
  });

  it("zh-Hant is its own table and never the Simplified one", () => {
    const hans = stringsFor("zh-Hans");
    const hant = stringsFor("zh-Hant");
    expect(hant).not.toBe(hans);
    expect(hant.startCall).not.toBe(hans.startCall);
    expect(resolveLang("zh-TW")).toBe("zh-Hant");
    // Simplified-only characters must not appear in the Traditional table.
    for (const v of Object.values(hant)) {
      expect(v).not.toMatch(/[开话连续发过这个说请问为页们时见现点关从还进麦风钮线错误态闭终结]/u);
    }
  });

  it("there is no bare zh table", () => {
    expect(stringsFor("zh" as Lang)).toBeUndefined();
  });

  it("only Hebrew is right-to-left", () => {
    expect(LANGS.filter((l) => dirFor(l) === "rtl")).toEqual(["he"]);
  });
});

describe("resolveLang / pickLang", () => {
  it.each([
    ["en-GB", "en"], ["he-IL", "he"], ["fr-FR", "fr"], ["it-IT", "it"],
    ["es-ES", "es"], ["es-MX", "es"], ["es-AR", "es"], ["es-CL", "es"],
    ["pt-PT", "pt"], ["pt-BR", "pt"], ["pt_BR", "pt"], ["FR", "fr"],
  ])("%s -> %s", (tag, lang) => expect(resolveLang(tag)).toBe(lang));

  it.each([undefined, null, "", "de-DE", "xx", "constructor", "toString"])("unsupported %p -> null", (tag) => {
    expect(resolveLang(tag)).toBeNull();
  });

  it("the agent language wins over the browser language", () => {
    vi.stubGlobal("navigator", { languages: ["fr-FR"], language: "fr-FR" });
    expect(pickLang("es-MX")).toBe("es");
  });

  it("falls back to English, ignoring the browser language", () => {
    vi.stubGlobal("navigator", { languages: ["fr-FR", "it-IT"], language: "fr-FR" });
    expect(pickLang()).toBe("en");
    expect(pickLang(null)).toBe("en");
    expect(pickLang("de-DE")).toBe("en");
  });
});

describe("errorText", () => {
  it("English keeps the server message", () => {
    expect(errorText("en", "fallback", "ws_failed", "Server said no")).toBe("Server said no");
    expect(errorText("en", "fallback")).toBe("fallback");
  });
  it.each(LANGS.filter((l) => l !== "en"))("%s never shows an English server message", (l) => {
    expect(errorText(l, "fallback", "ws_failed", "Server said no")).toBe("fallback");
    expect(errorText(l, "fallback", "concurrent_call_active", "x")).toBe(stringsFor(l).busy);
    expect(errorText(l, "fallback", "mic_unavailable", "x")).toBe(stringsFor(l).noMic);
  });
});

describe("voice widget", () => {
  const handlers = { onActivate: () => undefined, onHangup: () => undefined };

  it("English output is unchanged", () => {
    const cap = captureShadow();
    const h = mountShadow(document.createElement("div"), handlers, "", "en");
    const btn = cap.root().querySelector("button")!;
    expect(btn.querySelector(".label")!.textContent).toBe("Start call");
    expect(btn.getAttribute("aria-label")).toBe("Start voice call");
    expect(btn.querySelector(".close")!.getAttribute("aria-label")).toBe("End call");
    expect(btn.dir).toBe("ltr");
    h.setState("requesting_mic");
    expect(btn.querySelector(".label")!.textContent).toBe("Allow microphone…");
    h.setState("error", { errorMessage: "Boom", errorCode: "ws_failed" });
    expect(btn.querySelector(".label")!.textContent).toBe("Boom");
    h.setState("error");
    expect(btn.querySelector(".label")!.textContent).toBe("Something went wrong — Retry");
  });

  it.each(LANGS)("renders every state in %s", (l) => {
    const cap = captureShadow();
    const S = stringsFor(l);
    const h = mountShadow(document.createElement("div"), handlers, "", l);
    const btn = cap.root().querySelector("button")!;
    const label = () => btn.querySelector(".label")!.textContent;
    expect(label()).toBe(S.startCall);
    expect(btn.getAttribute("aria-label")).toBe(S.startAria);
    expect(btn.dir).toBe(l === "he" ? "rtl" : "ltr");
    expect(btn.lang).toBe(l);
    expect(btn.querySelector(".close")!.getAttribute("aria-label")).toBe(S.endCall);
    for (const [state, key] of [
      ["requesting_mic", "allowMic"], ["mic_denied", "micBlocked"], ["connecting", "connecting"],
      ["ending", "ending"], ["ended", "ended"],
    ] as const) {
      h.setState(state);
      expect(label()).toBe(S[key]);
    }
    h.setState("error", { errorMessage: "English server text", errorCode: "ws_failed" });
    expect(label()).toBe(l === "en" ? "English server text" : S.generic);
  });

  it("an integrator label wins over the default, in every language", () => {
    const cap = captureShadow();
    mountShadow(document.createElement("div"), handlers, "Appelez-nous", "fr");
    expect(cap.root().querySelector(".label")!.textContent).toBe("Appelez-nous");
  });

  it("setLang switches strings and direction on the live widget, including the current error", () => {
    const cap = captureShadow();
    const h = mountShadow(document.createElement("div"), handlers, "", "en");
    const btn = cap.root().querySelector("button")!;
    h.setLang("he");
    expect(btn.dir).toBe("rtl");
    expect(btn.querySelector(".label")!.textContent).toBe(stringsFor("he").startCall);
    h.setState("error", { errorMessage: "x", errorCode: "ws_failed" });
    h.setLang("fr");
    expect(btn.dir).toBe("ltr");
    expect(btn.querySelector(".label")!.textContent).toBe(stringsFor("fr").generic);
  });
});

describe("chat widget", () => {
  const handlers = { onActivate: () => undefined, onClose: () => undefined, onSend: () => undefined };

  it("English output is unchanged", () => {
    const cap = captureShadow();
    mountChatShadow(document.createElement("div"), handlers, "", "en");
    const r = cap.root();
    expect(r.querySelector(".launcher")!.getAttribute("aria-label")).toBe("Chat with us");
    expect(r.querySelector(".header span")!.textContent).toBe("Chat with us");
    expect(r.querySelector(".close")!.getAttribute("aria-label")).toBe("Close chat");
    expect(r.querySelector(".status-panel span:last-child")!.textContent).toBe("Connecting…");
    expect((r.querySelector(".input") as HTMLInputElement).placeholder).toBe("Type a message…");
    expect(r.querySelector(".send")!.getAttribute("aria-label")).toBe("Send");
  });

  it.each(LANGS)("renders chrome and end banners in %s", (l) => {
    const cap = captureShadow();
    const S = stringsFor(l);
    const h = mountChatShadow(document.createElement("div"), handlers, "", l);
    const r = cap.root();
    expect(r.querySelector(".launcher")!.getAttribute("aria-label")).toBe(S.chatWithUs);
    expect(r.querySelector(".header span")!.textContent).toBe(S.chatWithUs);
    expect(r.querySelector(".close")!.getAttribute("aria-label")).toBe(S.closeChat);
    expect(r.querySelector(".status-panel span:last-child")!.textContent).toBe(S.connecting);
    expect((r.querySelector(".input") as HTMLInputElement).placeholder).toBe(S.typeMessage);
    expect(r.querySelector(".send")!.getAttribute("aria-label")).toBe(S.send);
    const dir = l === "he" ? "rtl" : "ltr";
    expect((r.querySelector(".launcher") as HTMLElement).dir).toBe(dir);
    expect((r.querySelector(".panel") as HTMLElement).dir).toBe(dir);
    expect((r.querySelector(".panel") as HTMLElement).lang).toBe(l);

    h.setState("connecting");
    h.setState("ended");
    expect(r.querySelector(".restart")!.textContent).toBe(S.startNewChat);
    expect(r.querySelector(".messages")!.textContent).toContain(S.chatEnded);
    h.setState("connecting");
    h.setState("error");
    expect(r.querySelector(".restart")!.textContent).toBe(S.retry);
    expect(r.querySelector(".messages")!.textContent).toContain(S.chatError);
  });

  it("setLang re-labels the live chrome", () => {
    const cap = captureShadow();
    const h = mountChatShadow(document.createElement("div"), handlers, "", "en");
    h.setLang("es");
    expect(cap.root().querySelector(".header span")!.textContent).toBe(stringsFor("es").chatWithUs);
    expect((cap.root().querySelector(".panel") as HTMLElement).dir).toBe("ltr");
    h.setLang("he");
    expect((cap.root().querySelector(".panel") as HTMLElement).dir).toBe("rtl");
  });
});

describe("token response language", () => {
  const respond = (body: Record<string, unknown>) =>
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify(body), { status: 200 })));
  const args = { apiUrl: "https://x", embedId: "e", browserId: "b" };

  it("forwards language when the gateway sends it", async () => {
    respond({ token: "t", dispatchUrl: "https://d", language: "fr-FR" });
    expect((await requestToken(args)).language).toBe("fr-FR");
  });

  it("leaves it out for older gateways", async () => {
    respond({ token: "t", dispatchUrl: "https://d" });
    expect("language" in (await requestToken(args))).toBe(false);
  });
});
