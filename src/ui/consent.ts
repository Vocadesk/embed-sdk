// Pre-call / pre-chat AI + recording notice, rendered inside the embed's
// closed shadow root. Shown BEFORE getUserMedia (voice) and before the
// first chat session (text) so visitors know they're talking to an AI and
// that the conversation may be recorded. Wording pending legal sign-off.

import consentCss from "./consent.css?inline";

export { consentCss };

export const VOICE_NOTICE_TEXT =
  "You're about to talk to an AI assistant. This call may be recorded and transcribed.";
export const CHAT_NOTICE_TEXT =
  "You're chatting with an AI assistant. This conversation may be recorded.";

export interface ConsentHandle {
  root: HTMLElement;
  /** Move keyboard focus to the primary ("Start …") button. */
  focus(): void;
}

/** Only http(s) URLs are linked — never `javascript:` or other schemes. */
export function safeHttpUrl(raw: string | undefined): string | null {
  if (!raw) return null;
  try {
    const u = new URL(raw, location.href);
    return u.protocol === "https:" || u.protocol === "http:" ? u.href : null;
  } catch {
    return null;
  }
}

export function createConsent(opts: {
  text: string;
  startLabel: string;
  privacyUrl?: string;
  onAccept(): void;
  onCancel(): void;
}): ConsentHandle {
  const root = document.createElement("div");
  root.className = "consent";
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-label", "AI assistant notice");

  const text = document.createElement("p");
  text.className = "consent-text";
  text.textContent = opts.text;
  root.appendChild(text);

  const url = safeHttpUrl(opts.privacyUrl);
  if (url) {
    const link = document.createElement("a");
    link.className = "consent-link";
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "Privacy";
    root.appendChild(link);
  }

  const actions = document.createElement("div");
  actions.className = "consent-actions";
  const cancel = document.createElement("button");
  cancel.type = "button";
  cancel.className = "consent-btn";
  cancel.textContent = "Cancel";
  const start = document.createElement("button");
  start.type = "button";
  start.className = "consent-btn consent-primary";
  start.textContent = opts.startLabel;
  actions.append(cancel, start);
  root.appendChild(actions);

  cancel.addEventListener("click", (ev) => {
    ev.stopPropagation();
    opts.onCancel();
  });
  start.addEventListener("click", (ev) => {
    ev.stopPropagation();
    opts.onAccept();
  });
  root.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape") opts.onCancel();
  });

  return { root, focus: () => start.focus() };
}
