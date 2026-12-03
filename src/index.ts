// CallCat embed SDK entry point.
//
// Auto-binds any element with [data-callcat-embed] (voice) or
// [data-callcat-chat] (text chat) on DOMContentLoaded and exposes
// window.CallCat for programmatic use. The pre-rename names
// (data-vocadesk-embed / data-vocadesk-chat / window.Vocadesk) stay supported
// forever: snippets already pasted into customer sites use them.

import { Embed } from "./embed.js";
import { ChatEmbed } from "./chat.js";
import { VERSION } from "./version.js";
import type { ChatMountOptions, EmbedHandle, MountOptions } from "./types.js";

const ATTR = "data-callcat-embed";
const CHAT_ATTR = "data-callcat-chat";
const LEGACY_ATTR = "data-vocadesk-embed";
const LEGACY_CHAT_ATTR = "data-vocadesk-chat";
const BOUND_MARKER = "__vocadeskBound";
const CHAT_BOUND_MARKER = "__vocadeskChatBound";

interface HostElement extends HTMLElement {
  [BOUND_MARKER]?: Embed;
  [CHAT_BOUND_MARKER]?: ChatEmbed;
}

function bindElement(el: HTMLElement, overrideOptions?: Partial<MountOptions>): Embed | null {
  const host = el as HostElement;
  if (host[BOUND_MARKER]) return host[BOUND_MARKER] ?? null;
  const embedId = overrideOptions?.embedId ?? el.getAttribute(ATTR) ?? el.getAttribute(LEGACY_ATTR) ?? "";
  if (!embedId) return null;
  const opts: MountOptions = {
    embedId,
    ...(overrideOptions?.label !== undefined ? { label: overrideOptions.label } : {}),
    ...(overrideOptions?.apiUrl !== undefined ? { apiUrl: overrideOptions.apiUrl } : {}),
    ...(overrideOptions?.wssUrl !== undefined ? { wssUrl: overrideOptions.wssUrl } : {}),
  };
  const embed = new Embed({ host: el, options: opts });
  host[BOUND_MARKER] = embed;
  return embed;
}

function bindChatElement(
  el: HTMLElement,
  overrideOptions?: Partial<ChatMountOptions>,
): ChatEmbed | null {
  const host = el as HostElement;
  if (host[CHAT_BOUND_MARKER]) return host[CHAT_BOUND_MARKER] ?? null;
  const embedId = overrideOptions?.embedId ?? el.getAttribute(CHAT_ATTR) ?? el.getAttribute(LEGACY_CHAT_ATTR) ?? "";
  if (!embedId) return null;
  const opts: ChatMountOptions = {
    embedId,
    ...(overrideOptions?.label !== undefined ? { label: overrideOptions.label } : {}),
    ...(overrideOptions?.apiUrl !== undefined ? { apiUrl: overrideOptions.apiUrl } : {}),
  };
  const chatEmbed = new ChatEmbed({ host: el, options: opts });
  host[CHAT_BOUND_MARKER] = chatEmbed;
  return chatEmbed;
}

function resolveElement(target: string | HTMLElement): HTMLElement | null {
  if (typeof target === "string") {
    return document.querySelector<HTMLElement>(target);
  }
  return target instanceof HTMLElement ? target : null;
}

function mount(target: string | HTMLElement, options: MountOptions): EmbedHandle {
  const el = resolveElement(target);
  if (!el) throw new Error(`CallCat.mount: element not found for ${String(target)}`);
  const embed = bindElement(el, options);
  if (!embed) throw new Error("CallCat.mount: failed to bind (missing embedId)");
  return {
    destroy: () => {
      embed.destroy();
      delete (el as HostElement)[BOUND_MARKER];
    },
  };
}

function mountChat(target: string | HTMLElement, options: ChatMountOptions): EmbedHandle {
  const el = resolveElement(target);
  if (!el) throw new Error(`CallCat.mountChat: element not found for ${String(target)}`);
  const chatEmbed = bindChatElement(el, options);
  if (!chatEmbed) throw new Error("CallCat.mountChat: failed to bind (missing embedId)");
  return {
    destroy: () => {
      chatEmbed.destroy();
      delete (el as HostElement)[CHAT_BOUND_MARKER];
    },
  };
}

function autoBind(): void {
  const nodes = document.querySelectorAll<HTMLElement>(`[${ATTR}],[${LEGACY_ATTR}]`);
  nodes.forEach((el) => {
    bindElement(el);
  });
  const chatNodes = document.querySelectorAll<HTMLElement>(`[${CHAT_ATTR}],[${LEGACY_CHAT_ATTR}]`);
  chatNodes.forEach((el) => {
    bindChatElement(el);
  });
}

interface CallCatApi {
  mount(target: string | HTMLElement, options: MountOptions): EmbedHandle;
  mountChat(target: string | HTMLElement, options: ChatMountOptions): EmbedHandle;
  version: string;
}

const api: CallCatApi = { mount, mountChat, version: VERSION };

// Expose without clobbering anything the customer might have set already.
// window.Vocadesk is the very same object (legacy name).
const w = window as unknown as { CallCat?: CallCatApi; Vocadesk?: CallCatApi };
const shared = w.CallCat ?? w.Vocadesk ?? api;
if (shared !== api) Object.assign(shared, api);
w.CallCat = shared;
w.Vocadesk = shared;

// Safe to load with `defer` or after DOMContentLoaded; covers both cases.
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", autoBind, { once: true });
} else {
  autoBind();
}

// Re-export for tests + library consumers (the IIFE bundle exposes
// window.CallCat; this is for vitest only).
// `version` is also exported because the IIFE global IS this module namespace.
const version = VERSION;
export { Embed, ChatEmbed, VERSION, version, mount, mountChat, autoBind };
export type { MountOptions, ChatMountOptions, EmbedHandle };
