// Widget strings for the six supported languages. No i18n library — a plain
// table keeps the bundle small. Wording is neutral and formal (vous / usted /
// Lei / senhor-senhora); agents' language tags (en-GB, fr-FR, es-MX, pt-BR, he-IL …)
// map by their primary subtag.

import type { ErrorCode } from "./types.js";

export type Lang = "en" | "he" | "fr" | "es" | "it" | "pt";

export interface Strings {
  // voice
  startCall: string;
  startAria: string;
  allowMic: string;
  micBlocked: string;
  connecting: string;
  ending: string;
  ended: string;
  generic: string;
  endCall: string;
  // chat
  chatWithUs: string;
  closeChat: string;
  typeMessage: string;
  send: string;
  chatEnded: string;
  chatError: string;
  retry: string;
  startNewChat: string;
  // errors shown instead of the (English) server message in non-English widgets
  busy: string;
  noMic: string;
}

const TABLE: Record<Lang, Strings> = {
  en: {
    startCall: "Start call",
    startAria: "Start voice call",
    allowMic: "Allow microphone…",
    micBlocked: "Mic blocked — Retry",
    connecting: "Connecting…",
    ending: "Ending…",
    ended: "Call ended",
    generic: "Something went wrong — Retry",
    endCall: "End call",
    chatWithUs: "Chat with us",
    closeChat: "Close chat",
    typeMessage: "Type a message…",
    send: "Send",
    chatEnded: "Chat ended",
    chatError: "Something went wrong",
    retry: "Retry",
    startNewChat: "Start new chat",
    busy: "Another call is already active",
    noMic: "No microphone found",
  },
  he: {
    startCall: "התחילו שיחה",
    startAria: "התחלת שיחה קולית",
    allowMic: "אשרו גישה למיקרופון…",
    micBlocked: "המיקרופון חסום — נסו שוב",
    connecting: "מתחבר…",
    ending: "מסיים…",
    ended: "השיחה הסתיימה",
    generic: "משהו השתבש — נסו שוב",
    endCall: "סיום שיחה",
    chatWithUs: "שוחחו איתנו",
    closeChat: "סגירת הצ'אט",
    typeMessage: "הקלידו הודעה…",
    send: "שליחה",
    chatEnded: "הצ'אט הסתיים",
    chatError: "משהו השתבש",
    retry: "נסו שוב",
    startNewChat: "התחלת צ'אט חדש",
    busy: "כבר מתקיימת שיחה אחרת",
    noMic: "לא נמצא מיקרופון",
  },
  fr: {
    startCall: "Démarrer l'appel",
    startAria: "Démarrer un appel vocal",
    allowMic: "Autorisez le microphone…",
    micBlocked: "Micro bloqué — Réessayer",
    connecting: "Connexion…",
    ending: "Fin de l'appel…",
    ended: "Appel terminé",
    generic: "Une erreur s'est produite — Réessayer",
    endCall: "Terminer l'appel",
    chatWithUs: "Discutez avec nous",
    closeChat: "Fermer le chat",
    typeMessage: "Saisissez votre message…",
    send: "Envoyer",
    chatEnded: "Chat terminé",
    chatError: "Une erreur s'est produite",
    retry: "Réessayer",
    startNewChat: "Démarrer un nouveau chat",
    busy: "Un autre appel est déjà en cours",
    noMic: "Microphone introuvable",
  },
  es: {
    startCall: "Iniciar llamada",
    startAria: "Iniciar llamada de voz",
    allowMic: "Permita el micrófono…",
    micBlocked: "Micrófono bloqueado — Reintentar",
    connecting: "Conectando…",
    ending: "Finalizando…",
    ended: "Llamada finalizada",
    generic: "Algo salió mal — Reintentar",
    endCall: "Finalizar llamada",
    chatWithUs: "Chatee con nosotros",
    closeChat: "Cerrar chat",
    typeMessage: "Escriba un mensaje…",
    send: "Enviar",
    chatEnded: "Chat finalizado",
    chatError: "Algo salió mal",
    retry: "Reintentar",
    startNewChat: "Iniciar un chat nuevo",
    busy: "Ya hay otra llamada en curso",
    noMic: "No se encontró ningún micrófono",
  },
  it: {
    startCall: "Avvia la chiamata",
    startAria: "Avvia una chiamata vocale",
    allowMic: "Consenta il microfono…",
    micBlocked: "Microfono bloccato — Riprova",
    connecting: "Connessione in corso…",
    ending: "Chiusura in corso…",
    ended: "Chiamata terminata",
    generic: "Si è verificato un errore — Riprova",
    endCall: "Termina la chiamata",
    chatWithUs: "Chatti con noi",
    closeChat: "Chiudi la chat",
    typeMessage: "Scriva un messaggio…",
    send: "Invia",
    chatEnded: "Chat terminata",
    chatError: "Si è verificato un errore",
    retry: "Riprova",
    startNewChat: "Avvia una nuova chat",
    busy: "È già in corso un'altra chiamata",
    noMic: "Microfono non trovato",
  },
  pt: {
    startCall: "Iniciar chamada",
    startAria: "Iniciar chamada de voz",
    allowMic: "Permita o microfone…",
    micBlocked: "Microfone bloqueado — Tentar novamente",
    connecting: "Conexão em curso…",
    ending: "Encerrando…",
    ended: "Chamada encerrada",
    generic: "Ocorreu um erro — Tentar novamente",
    endCall: "Terminar chamada",
    chatWithUs: "Fale conosco",
    closeChat: "Fechar chat",
    typeMessage: "Escreva uma mensagem…",
    send: "Enviar",
    chatEnded: "Chat encerrado",
    chatError: "Ocorreu um erro",
    retry: "Tentar novamente",
    startNewChat: "Iniciar novo chat",
    busy: "Já existe outra chamada em curso",
    noMic: "Microfone não encontrado",
  },
};

/** "fr-FR" / "pt_BR" / "HE" → "fr" / "pt" / "he"; null when unsupported or empty. */
export function resolveLang(tag: string | null | undefined): Lang | null {
  const primary = (tag ?? "").toLowerCase().split(/[-_]/)[0] ?? "";
  return primary in TABLE ? (primary as Lang) : null;
}

/**
 * Widget language: the agent's language when the token response carries one
 * (and it is supported), else the browser's, else English.
 */
export function pickLang(agentLanguage?: string | null): Lang {
  const fromAgent = resolveLang(agentLanguage);
  if (fromAgent) return fromAgent;
  if (typeof navigator !== "undefined") {
    for (const tag of navigator.languages ?? [navigator.language]) {
      const l = resolveLang(tag);
      if (l) return l;
    }
  }
  return "en";
}

export const stringsFor = (lang: Lang): Strings => TABLE[lang];
export const dirFor = (lang: Lang): "rtl" | "ltr" => (lang === "he" ? "rtl" : "ltr");

/**
 * Error text for the error state. Server messages are English, so only the
 * English widget shows them verbatim; other languages map the error code.
 */
export function errorText(
  lang: Lang,
  fallback: string,
  code?: ErrorCode,
  message?: string,
): string {
  if (lang === "en") return message ? message : fallback;
  if (code === "concurrent_call_active") return TABLE[lang].busy;
  if (code === "mic_unavailable") return TABLE[lang].noMic;
  return fallback;
}
