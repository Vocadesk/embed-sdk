// Widget strings for the nine supported languages. No i18n library — a plain
// table keeps the bundle small. Wording is neutral and formal (vous / usted /
// Lei / senhor-senhora / 您 / Вы); agents' language tags (en-GB, fr-FR, es-MX,
// pt-BR, he-IL, ru-RU …) map by their primary subtag. Chinese is keyed by script,
// not by prefix: zh-CN -> zh-Hans, zh-TW -> zh-Hant (never Simplified).
//
// UNREVIEWED: the fr/es/it/pt/zh-Hans/zh-Hant/ru wording is agent-written and has
// not been checked by a native speaker yet.

import type { ErrorCode } from "./types.js";

export type Lang = "en" | "he" | "fr" | "es" | "it" | "pt" | "zh-Hans" | "zh-Hant" | "ru";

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
  "zh-Hans": {
    startCall: "开始通话",
    startAria: "开始语音通话",
    allowMic: "请允许使用麦克风…",
    micBlocked: "麦克风已被阻止 — 重试",
    connecting: "正在连接…",
    ending: "正在结束…",
    ended: "通话已结束",
    generic: "出了点问题 — 重试",
    endCall: "结束通话",
    chatWithUs: "在线咨询",
    closeChat: "关闭聊天",
    typeMessage: "请输入消息…",
    send: "发送",
    chatEnded: "聊天已结束",
    chatError: "出了点问题",
    retry: "重试",
    startNewChat: "开始新的聊天",
    busy: "已有另一通通话正在进行",
    noMic: "未找到麦克风",
  },
  "zh-Hant": {
    startCall: "開始通話",
    startAria: "開始語音通話",
    allowMic: "請允許使用麥克風…",
    micBlocked: "麥克風已被封鎖 — 重試",
    connecting: "連線中…",
    ending: "結束中…",
    ended: "通話已結束",
    generic: "發生錯誤 — 重試",
    endCall: "結束通話",
    chatWithUs: "線上諮詢",
    closeChat: "關閉聊天",
    typeMessage: "請輸入訊息…",
    send: "傳送",
    chatEnded: "聊天已結束",
    chatError: "發生錯誤",
    retry: "重試",
    startNewChat: "開始新的聊天",
    busy: "已有另一通通話正在進行",
    noMic: "找不到麥克風",
  },
  ru: {
    startCall: "Начать звонок",
    startAria: "Начать голосовой звонок",
    allowMic: "Разрешите доступ к микрофону…",
    micBlocked: "Микрофон заблокирован — Повторить",
    connecting: "Соединение…",
    ending: "Завершение…",
    ended: "Звонок завершён",
    generic: "Что-то пошло не так — Повторить",
    endCall: "Завершить звонок",
    chatWithUs: "Напишите нам",
    closeChat: "Закрыть чат",
    typeMessage: "Введите сообщение…",
    send: "Отправить",
    chatEnded: "Чат завершён",
    chatError: "Что-то пошло не так",
    retry: "Повторить",
    startNewChat: "Начать новый чат",
    busy: "Другой звонок уже идёт",
    noMic: "Микрофон не найден",
  },
};

/**
 * "fr-FR" / "pt_BR" / "HE" -> "fr" / "pt" / "he"; null when unsupported or empty.
 * Chinese maps by script: zh-CN/zh-SG/zh-Hans/bare zh -> "zh-Hans";
 * zh-TW/zh-HK/zh-MO/zh-Hant -> "zh-Hant". Never Traditional -> Simplified.
 */
export function resolveLang(tag: string | null | undefined): Lang | null {
  const parts = (tag ?? "").toLowerCase().split(/[-_]/);
  const primary = parts[0] ?? "";
  if (primary === "zh") {
    return parts.some((p) => p === "hant" || p === "tw" || p === "hk" || p === "mo")
      ? "zh-Hant"
      : "zh-Hans";
  }
  return Object.prototype.hasOwnProperty.call(TABLE, primary) ? (primary as Lang) : null;
}

/**
 * Widget language: the agent's language when the token response carries one
 * (and it is supported), else English. Never the visitor's browser language.
 */
export function pickLang(agentLanguage?: string | null): Lang {
  const fromAgent = resolveLang(agentLanguage);
  if (fromAgent) return fromAgent;
  // Deliberately NOT the browser language: embeds created before the language
  // column existed carry none, and an English agent must not render French.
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
