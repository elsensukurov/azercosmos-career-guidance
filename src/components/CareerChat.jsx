import CompanionAvatar from "./CompanionAvatar";
import { findCompanion } from "../../shared/companions";
import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, RotateCcw, ArrowUpRight, X } from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import MiniMarkdown from "./MiniMarkdown";
import { NoBackend, chatAvailable, sendChat } from "../worksheets/api";
import { contactUrl } from "../config/site";

// ─────────────────────────────────────────────────────────────────────────
// Career helper: a floating chat on every page. Answers come from
// /api/chat (Groq). The conversation is kept in this browser tab only
// (sessionStorage) and is never saved on the server. Hidden when the AI
// isn't set up or there is no backend.
// ─────────────────────────────────────────────────────────────────────────

const MAX_LENGTH = 1500;
const MAX_KEPT = 20; // the API accepts at most 20 messages

const SUGGESTIONS = [
  "How do I find an internship?",
  "What should my first CV include?",
  "Hansı peşələr mənə uyğun ola bilər?",
  "How do I prepare for a job interview?",
];

function load(key) {
  try {
    const saved = JSON.parse(sessionStorage.getItem(key) || "[]");
    return Array.isArray(saved) ? saved.filter((m) => m && typeof m.content === "string") : [];
  } catch {
    return [];
  }
}

function save(key, messages) {
  try {
    sessionStorage.setItem(key, JSON.stringify(messages));
  } catch {
    // storage blocked: the chat still works for this page
  }
}

export default function CareerChat() {
  const { user } = useAuth();
  const companion = findCompanion(user?.companion?.id);
  const firstName = (user?.name || user?.email?.split("@")[0] || "").split(" ")[0];
  const storageKey = `career-helper-chat:${user?.id ?? "guest"}` + (companion ? ":" + companion.id : "");
  const [available, setAvailable] = useState(null);
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState(() => load(storageKey));
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const listRef = useRef(null);
  const inputRef = useRef(null);
  const buttonRef = useRef(null);
  const closeRef = useRef(null);

  useEffect(() => {
    if (!open || available !== null) return;
    let alive = true;
    chatAvailable()
      .then((d) => alive && setAvailable(Boolean(d.available)))
      .catch(() => alive && setAvailable(false));
    return () => {
      alive = false;
    };
  }, [open, available]);

  useEffect(() => save(storageKey, messages), [storageKey, messages]);

  useEffect(() => {
    if (open) (available ? inputRef.current : closeRef.current)?.focus();
  }, [open, available]);

  useEffect(() => {
    const onOpen = (event) => {
      if (event.detail?.challenge && companion) {
        setDraft(current => current || "Help me get started with this challenge. " + companion.challenge);
      }
      setOpen(true);
    };
    window.addEventListener("open-career-chat", onOpen);
    return () => window.removeEventListener("open-career-chat", onOpen);
  }, [companion]);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, sending, open]);

  const close = useCallback(() => {
    setOpen(false);
    requestAnimationFrame(() => buttonRef.current?.focus());
  }, []);

  const ask = useCallback(
    async (history) => {
      setSending(true);
      setError("");
      try {
        const { reply } = await sendChat(history.slice(-MAX_KEPT));
        setMessages([...history, { role: "assistant", content: reply }].slice(-MAX_KEPT));
      } catch (err) {
        setError(err instanceof NoBackend ? "The career helper needs the backend." : err.message);
      } finally {
        setSending(false);
      }
    },
    [],
  );

  const submit = (text) => {
    const content = text.trim();
    if (!content || sending) return;
    const history = [...messages, { role: "user", content }].slice(-MAX_KEPT);
    setMessages(history);
    setDraft("");
    ask(history);
  };

  const retry = () => {
    if (messages.length && messages[messages.length - 1].role === "user") ask(messages);
  };

  const clear = () => {
    setMessages([]);
    setError("");
    inputRef.current?.focus();
  };

  return (
    <>
      {!open && (
        <button
          ref={buttonRef}
          type="button"
          onClick={() => setOpen(true)}
          className="helper-launch fixed right-3 bottom-4 z-40 size-[76px] md:right-7 md:bottom-7 md:size-[112px] print:hidden"
          aria-label="Open the career helper"
          aria-haspopup="dialog"
        >
          {companion ? <CompanionAvatar item={companion} className="w-full ring-4 ring-[#7145c2]" /> : <>
          <img src="/images/zafer.png" alt="" className="helper-body" />
          <img src="/images/zafer.png" alt="" className="helper-hand" /></>}
          <span aria-hidden="true">?</span>
        </button>
      )}

      {open && (
        <div
          role="dialog"
          aria-label="Career helper"
          onKeyDown={(e) => e.key === "Escape" && close()}
          className="fixed right-4 bottom-4 z-50 flex h-[calc(100dvh-2rem)] w-[min(460px,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl border border-line bg-paper shadow-2xl print:hidden"
        >
          <div className="flex items-start justify-between gap-3 bg-stage-1 px-[22px] py-[22px] text-white">
            <div className="flex items-center gap-3">
              {companion ? <CompanionAvatar item={companion} className="size-[42px] shrink-0" /> :
                <img src="/images/zafer.png" alt="" className="size-[42px] shrink-0 rounded-full bg-white p-1"/>}
              <div><p className="font-display text-base font-bold">{companion?.name || "Career helper"}</p>
              <p className="text-xs text-white/70">{companion?.skill || "Answers in any language"}</p></div>
            </div>
            <div className="flex items-center gap-1">
              {available && messages.length > 0 && (
                <button
                  type="button"
                  onClick={clear}
                  className="rounded-full p-1.5 text-white/80 hover:bg-white/10 hover:text-white"
                  aria-label="Start a new conversation"
                  title="New conversation"
                >
                  <RotateCcw size={16} />
                </button>
              )}
              <button
                ref={closeRef}
                type="button"
                onClick={close}
                className="rounded-full p-1.5 text-white/80 hover:bg-white/10 hover:text-white"
                aria-label="Close the career helper"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {available ? <>
          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-5 py-4 [overflow-wrap:anywhere]" aria-live="polite">
            {messages.length === 0 && (
              <div>
                <p className="font-display text-[34px] font-bold tracking-tight text-ink">
                  Hi{firstName ? ` ${firstName}` : ""}.
                </p>
                <p className="mt-1 text-sm leading-relaxed text-slate">
                  {companion ? companion.tip : "Ask about careers, education or a worksheet."} Avoid sharing personal details.
                </p>
                <div className="mt-10 flex flex-col items-start gap-2">
                  {(companion ? ["Help me with my first challenge.", ...SUGGESTIONS] : SUGGESTIONS).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => submit(s)}
                      className="rounded-full border border-line bg-page-bg px-3.5 py-2 text-left text-xs font-medium text-ink transition-colors hover:bg-card"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((m, i) =>
              m.role === "user" ? (
                <div key={i} className="flex justify-end">
                  <p className="max-w-[85%] rounded-2xl rounded-br-sm bg-stage-2 px-4 py-2.5 text-sm whitespace-pre-wrap text-white shadow-xs">
                    {m.content}
                  </p>
                </div>
              ) : (
                <div key={i} className="flex justify-start">
                  <MiniMarkdown
                    text={m.content}
                    className="max-w-[90%] rounded-2xl rounded-bl-sm border border-line bg-page-bg px-4 py-3 text-sm leading-relaxed text-ink"
                  />
                </div>
              ),
            )}

            {sending && (
              <p className="flex items-center gap-2 text-xs text-slate">
                <Loader2 size={14} className="animate-spin" aria-hidden="true" /> Thinking…
              </p>
            )}
            {error && (
              <div role="alert" className="rounded-2xl bg-[#fdecec] px-3.5 py-2.5 text-xs text-[#9b1c1d]">
                {error}{" "}
                {messages.at(-1)?.role === "user" && (
                  <button type="button" onClick={retry} className="font-semibold underline">
                    Try again
                  </button>
                )}
              </div>
            )}
          </div>

          <form
            className="border-t border-line bg-paper px-4 pt-3 pb-3"
            onSubmit={(e) => {
              e.preventDefault();
              submit(draft);
            }}
          >
            <div className="flex items-center gap-2 rounded-full border border-line bg-page-bg p-1.5 pl-4 focus-within:border-stage-2 focus-within:ring-2 focus-within:ring-stage-2/20">
              <label htmlFor="career-chat-input" className="sr-only">
                Your question
              </label>
              <input
                id="career-chat-input"
                ref={inputRef}
                type="text"
                value={draft}
                maxLength={MAX_LENGTH}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Ask anything…"
                className="min-w-0 flex-1 bg-transparent text-sm text-ink placeholder:text-slate focus:outline-none"
              />
              <button
                type="submit"
                disabled={sending || !draft.trim()}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-stage-1 text-white transition-transform hover:scale-105 disabled:opacity-40"
                aria-label="Send"
              >
                <ArrowUpRight size={20} />
              </button>
            </div>
            <p className="mt-2 text-center text-[11px] leading-snug text-slate">
              AI responses may contain errors. The server does not store messages.
            </p>
          </form>
          </> : (
            <div className="flex-1 px-5 py-6 text-sm text-slate" role="status">
              {available === null ? "Connecting to the career helper…" : (
                <>The career helper is currently unavailable. Contact <a className="underline" href={contactUrl} target="_blank" rel="noopener noreferrer">Space Academy</a> for help.</>
              )}
            </div>
          )}
        </div>
      )}
    </>
  );
}
