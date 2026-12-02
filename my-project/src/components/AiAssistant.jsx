import React, { useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import {
  MessageCircle,
  X,
  Send,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { sendAiMessage, getAiStatus, updateAiSettings } from "../api/ai.api";
import { getAiContext } from "../utils/aiContext";

const SUGGESTIONS = [
  "What's open now?",
  "Light portion tips",
  "Veg options today",
];

const readUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
};

const AiAssistant = () => {
  const location = useLocation();

  const user = useMemo(readUser, [location.pathname]);
  const loggedIn = Boolean(user && localStorage.getItem("token"));
  const isAdmin = user?.role?.toLowerCase() === "admin";
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState("chat");
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState(null);
  const [model, setModel] = useState("gpt-4o-mini");
  const [saving, setSaving] = useState(false);

  const bottomRef = useRef(null);

  useEffect(() => {
    if (loggedIn && messages.length === 0) {
      setMessages([
        {
          role: "assistant",
          content: `Hi ${user?.name || "there"}! Ask me about today's menu, portions or how booking works.`,
        },
      ]);
    }
    if (!loggedIn) setMessages([]);
  }, [loggedIn]);

  useEffect(() => {
    if (!open || status || !loggedIn) return;
    getAiStatus()
      .then((r) => {
        if (r.success) {
          setStatus(r);
          setModel(r.model);
        }
      })
      .catch(() => {});
  }, [open, status, loggedIn]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending, open, tab]);

  const send = async (text) => {
    const content = text.trim();
    if (!content || sending) return;

    const next = [...messages, { role: "user", content }];
    setMessages(next);
    setInput("");
    setSending(true);

    try {
      const result = await sendAiMessage(
        next.map(({ role, content }) => ({ role, content })),
        getAiContext(),
      );
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: result.reply || result.message },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          error: true,
          content:
            err.response?.data?.message ||
            "Could not reach the assistant. Please try again.",
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const saveModel = async () => {
    setSaving(true);
    try {
      const r = await updateAiSettings(model);
      if (r.success) {
        setStatus((s) => ({ ...s, model: r.model }));
        toast.success(`Saved. Now using ${r.model}.`);
      } else {
        toast.error(r.message || "Could not save");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not save");
    } finally {
      setSaving(false);
    }
  };

  if (!loggedIn) return null;

  const activeModel = status?.model || model;

  return (
    <div className="fixed bottom-4 right-4 z-50 print:hidden">
      {open && (
        <div className="mb-3 w-[calc(100vw-2rem)] sm:w-[400px] h-[75vh] max-h-[560px] bg-white border border-[#F0B9AD] rounded-3xl shadow-2xl overflow-hidden flex flex-col">
          <div className="bg-[#302e2b] text-white px-4 py-3.5 flex items-center gap-3">
            <div className="w-10 h-10  rounded-full bg-emerald-700 flex items-center justify-center">
              <MessageCircle size={18} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-bold leading-tight">FoodWise AI</p>
              <p className="text-xs text-emerald-400 truncate">
                OpenAI · {activeModel}
              </p>
            </div>

            <div className="flex items-center gap-1 text-sm font-semibold">
              <button
                onClick={() => setTab("chat")}
                className={`px-3 py-1 rounded-full cursor-pointer ${
                  tab === "chat"
                    ? "bg-secondary text-white"
                    : "text-white/80 hover:text-white"
                }`}
              >
                Chat
              </button>
              {isAdmin && (
                <button
                  onClick={() => setTab("setup")}
                  className={`px-3 py-1 rounded-full cursor-pointer ${
                    tab === "setup"
                      ? "bg-secondary text-white"
                      : "text-white/80 hover:text-white"
                  }`}
                >
                  Setup
                </button>
              )}
            </div>

            <button
              onClick={() => setOpen(false)}
              aria-label="Close assistant"
              className="p-1 text-white/70 hover:text-white cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>

          {tab === "chat" && (
            <>
              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-white">
                {messages.map((m, i) => (
                  <div
                    key={i}
                    className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[85%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
                        m.role === "user"
                          ? "bg-secondary text-white rounded-br-md"
                          : m.error
                            ? "bg-red-50 text-red-600 border border-red-200 rounded-bl-md"
                            : "bg-[#FBF1ED] text-slate-800 rounded-bl-md"
                      }`}
                    >
                      {m.content}
                    </div>
                  </div>
                ))}

                {sending && (
                  <div className="flex justify-start">
                    <div className="bg-[#FBF1ED] px-4 py-3 rounded-2xl rounded-bl-md">
                      <Loader2
                        size={16}
                        className="animate-spin text-secondary"
                      />
                    </div>
                  </div>
                )}
                <div ref={bottomRef} />
              </div>

              {messages.length <= 1 && (
                <div className="px-4 pb-2 flex flex-wrap gap-2">
                  {SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      onClick={() => send(s)}
                      className="px-3 py-1.5 rounded-full border border-[#F0B9AD] text-xs text-slate-700 hover:bg-rose-50 cursor-pointer"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}

              <div className="border-t border-rose-100 p-3 flex items-center gap-2">
                <input
                  type="text"
                  value={input}
                  maxLength={500}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && send(input)}
                  placeholder="Ask about today's menu or portions..."
                  className="flex-1 min-w-0 px-4 py-2.5 border border-[#F0B9AD] rounded-full text-sm outline-none focus:border-secondary"
                />
                <button
                  onClick={() => send(input)}
                  disabled={sending || !input.trim()}
                  aria-label="Send"
                  className="w-10 h-10 shrink-0 rounded-full bg-secondary text-white flex items-center justify-center hover:opacity-90 disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
                >
                  <Send size={16} />
                </button>
              </div>
            </>
          )}

          {tab === "setup" && isAdmin && (
            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              <div
                className={`flex items-start gap-3 rounded-2xl p-4 text-sm ${
                  status?.configured
                    ? "bg-emerald-50 border border-emerald-200 text-emerald-800"
                    : "bg-amber-50 border border-amber-200 text-amber-800"
                }`}
              >
                {status?.configured ? (
                  <CheckCircle2 size={18} className="shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle size={18} className="shrink-0 mt-0.5" />
                )}
                <div>
                  <p className="font-semibold">
                    {status
                      ? status.configured
                        ? "OpenAI key is configured"
                        : "OpenAI key is missing"
                      : "Checking..."}
                  </p>
                  <p className="text-xs mt-1">
                    The API key is stored on the server in{" "}
                    <code className="font-mono">backend/.env</code> as{" "}
                    <code className="font-mono">OPENAI_API_KEY</code>. It is
                    never sent to the browser.
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-2">
                  Model
                </label>
                <select
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  className="w-full px-4 py-2.5 border border-[#F0B9AD] rounded-xl text-sm outline-none focus:border-secondary bg-white"
                >
                  {(status?.models || ["gpt-4o-mini", "gpt-4o"]).map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-slate-500 mt-1.5">
                  gpt-4o-mini is faster and much cheaper. gpt-4o gives more
                  detailed answers.
                </p>
              </div>

              <button
                onClick={saveModel}
                disabled={saving}
                className="w-full bg-secondary text-white font-semibold py-2.5 rounded-full hover:opacity-90 disabled:opacity-60 cursor-pointer flex items-center justify-center gap-2"
              >
                {saving && <Loader2 size={14} className="animate-spin" />}
                Save settings
              </button>
            </div>
          )}
        </div>
      )}

      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="Open FoodWise AI"
        className="ml-auto w-14 h-14 rounded-full bg-secondary text-white  flex items-center justify-center hover:scale-105 transition cursor-pointer"
      >
        {open ? <X size={22} /> : <MessageCircle size={22} />}
      </button>
    </div>
  );
};

export default AiAssistant;
