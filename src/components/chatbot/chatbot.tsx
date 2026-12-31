"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Lock, MessageCircle, Send, X } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { api, formatPrice } from "@/lib/api";
import type { ChatMessage, ChatResponse, Listing } from "@/types/type";

export default function Chatbot() {
  const { data: session, isPending: isSessionLoading } = useSession();
  const isAuthenticated = Boolean(session?.user);

  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        'Hello! I\'m the Bechedaw Assistant. Tell me what you\'re looking for — for example, "I need a used iPhone under 30,000 BDT in Dhaka" — and I\'ll check real listings for you.',
    },
  ]);

  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  async function sendMessage() {
    const text = input.trim();
    if (!isAuthenticated || !text || isLoading) return;

    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setInput("");
    setError("");
    setIsLoading(true);

    try {
      const data = await api.post<ChatResponse>("/api/ai/chat", {
        message: text,
      });

      if (data.aiUnavailable) {
        setError(
          data.reply ||
            "The AI assistant is temporarily unavailable. Please try again later.",
        );
        if (data.listings && data.listings.length > 0) {
          setMessages((prev) => [
            ...prev,
            {
              role: "assistant",
              content: "Here are matching listings from the marketplace:",
              listings: data.listings,
            },
          ]);
        }
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.reply,
          listings: data.listings || [],
        },
      ]);
    } catch (err) {
      const status = (err as { status?: number }).status;
      if (status === 401) {
        setError("Please log in to use the chatbot.");
        return;
      }
      setError(
        err instanceof Error
          ? err.message
          : "The assistant is unavailable right now. Please try Browse Listings.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    sendMessage();
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  return (
    <>
      {isOpen && (
        <section
          aria-label="Bechedaw Assistant chat"
          className="fixed bottom-20 right-4 z-50 flex h-[min(540px,75vh)] w-[min(380px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl dark:border-stone-700 dark:bg-stone-900"
        >
          <div className="flex items-center justify-between bg-stone-900 px-4 py-3 text-white">
            <div>
              <h3 className="font-semibold">Bechedaw Assistant</h3>
              <p className="text-xs text-stone-300">
                Real listings, honest answers
              </p>
            </div>
            <button
              type="button"
              aria-label="Close chat"
              onClick={() => setIsOpen(false)}
              className="rounded-lg p-1.5 hover:bg-white/10"
            >
              <X size={18} />
            </button>
          </div>

          {isSessionLoading ? (
            <div className="flex flex-1 items-center justify-center p-6 text-sm text-stone-500 dark:text-stone-400">
              Checking your session…
            </div>
          ) : !isAuthenticated ? (
            <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-800 dark:bg-stone-800 dark:text-amber-300">
                <Lock size={22} />
              </div>
              <h4 className="mt-4 text-base font-bold text-stone-900 dark:text-stone-100">
                Login required
              </h4>
              <p className="mt-2 max-w-xs text-sm text-stone-500 dark:text-stone-400">
                Please log in to use the chatbot.
              </p>
              <Link
                href="/signin"
                onClick={() => setIsOpen(false)}
                className="mt-5 inline-flex items-center justify-center rounded-xl bg-amber-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-amber-800"
              >
                Login
              </Link>
            </div>
          ) : (
            <div className="flex-1 space-y-3 overflow-y-auto p-3">
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={`max-w-[88%] ${m.role === "user" ? "ml-auto" : ""}`}
                >
                  <div
                    className={`whitespace-pre-wrap rounded-2xl px-3 py-2 text-sm ${
                      m.role === "user"
                        ? "bg-amber-700 text-white"
                        : "bg-stone-100 text-stone-800 dark:bg-stone-800 dark:text-stone-100"
                    }`}
                  >
                    {m.content}
                  </div>
                  {m.listings && m.listings.length > 0 && (
                    <div className="mt-2 space-y-2">
                      {m.listings.map((l) => (
                        <Link
                          key={l._id}
                          href={`/listings/${l._id}`}
                          onClick={() => setIsOpen(false)}
                          className="flex items-center gap-3 rounded-xl border border-stone-200 bg-white p-2 transition hover:border-amber-600 dark:border-stone-700 dark:bg-stone-900"
                        >
                          {l.images?.[0] ? (
                            <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg">
                              <Image
                                src={l.images[0]}
                                alt=""
                                fill
                                sizes="48px"
                                className="object-cover"
                              />
                            </span>
                          ) : null}
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-semibold">
                              {l.title}
                            </span>
                            <span className="block text-xs font-bold text-amber-700 dark:text-amber-400">
                              {formatPrice(l.price)} · {l.location}
                            </span>
                          </span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {isLoading && (
                <p className="text-sm text-stone-500 dark:text-stone-400">
                  Bechedaw Assistant is checking real listings…
                </p>
              )}
              {error && (
                <p
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
                >
                  {error}
                </p>
              )}
              <div ref={endRef} />
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="flex items-end gap-2 border-t border-stone-200 p-3 dark:border-stone-700"
          >
            <textarea
              rows={1}
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                if (error) setError("");
              }}
              onKeyDown={handleKeyDown}
              disabled={!isAuthenticated || isSessionLoading || isLoading}
              placeholder={
                isAuthenticated
                  ? "Ask about products, prices, selling…"
                  : "Log in to use the chatbot…"
              }
              aria-label="Message Bechedaw Assistant"
              className="max-h-24 min-w-0 flex-1 resize-none rounded-xl border border-stone-300 px-3 py-2 text-sm outline-none focus:border-amber-600 disabled:opacity-60 dark:border-stone-700 dark:bg-stone-900"
            />
            <button
              type="submit"
              disabled={
                !isAuthenticated ||
                isSessionLoading ||
                !input.trim() ||
                isLoading
              }
              aria-label="Send message"
              className="rounded-xl bg-amber-700 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-amber-800 disabled:opacity-50"
            >
              <Send size={16} />
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((o) => !o)}
        aria-label="Chat with Bechedaw Assistant"
        className="fixed bottom-4 right-4 z-50 inline-flex items-center gap-2 rounded-full bg-stone-900 px-5 py-3 font-medium text-white shadow-lg transition hover:bg-amber-700 dark:bg-amber-100 dark:text-stone-900"
      >
        <MessageCircle size={18} />
        {isOpen ? "Close chat" : "Bechedaw Assistant"}
      </button>
    </>
  );
}
