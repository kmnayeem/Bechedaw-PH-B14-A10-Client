"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { MessageCircle, Send, X } from "lucide-react";
import { api, formatPrice, type Listing } from "@/lib/api";

type Msg = { role: "user" | "assistant"; content: string; listings?: Listing[] };

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [messages, setMessages] = useState<Msg[]>([
    { role: "assistant", content: "Hello! I'm the Bechedaw Assistant. Tell me what you're looking for — for example, \"I need a used iPhone under 30,000 BDT in Dhaka\" — and I'll check real listings for you." },
  ]);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, isLoading]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || isLoading) return;
    setMessages((m) => [...m, { role: "user", content: text }]);
    setInput("");
    setError("");
    setIsLoading(true);
    try {
      const data = await api.post<{ reply: string; listings?: Listing[] }>("/api/ai/chat", { message: text }, false);
      setMessages((m) => [...m, { role: "assistant", content: data.reply, listings: data.listings || [] }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "The assistant is unavailable right now. Please try Browse Listings.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <>
      {isOpen && (
        <section aria-label="Bechedaw Assistant chat" className="fixed bottom-20 right-4 z-50 flex h-[min(540px,75vh)] w-[min(380px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl dark:border-stone-700 dark:bg-stone-900">
          <div className="flex items-center justify-between bg-stone-900 px-4 py-3 text-white">
            <div>
              <h3 className="font-semibold">Bechedaw Assistant</h3>
              <p className="text-xs text-stone-300">Real listings, honest answers</p>
            </div>
            <button type="button" aria-label="Close chat" onClick={() => setIsOpen(false)} className="rounded-lg p-1.5 hover:bg-white/10"><X size={18} /></button>
          </div>
          <div className="flex-1 space-y-3 overflow-y-auto p-3">
            {messages.map((m, i) => (
              <div key={i} className={`max-w-[88%] ${m.role === "user" ? "ml-auto" : ""}`}>
                <div className={`whitespace-pre-wrap rounded-2xl px-3 py-2 text-sm ${m.role === "user" ? "bg-amber-700 text-white" : "bg-stone-100 text-stone-800 dark:bg-stone-800 dark:text-stone-100"}`}>{m.content}</div>
                {m.listings && m.listings.length > 0 && (
                  <div className="mt-2 space-y-2">
                    {m.listings.map((l) => (
                      <Link key={l._id} href={`/listings/${l._id}`} onClick={() => setIsOpen(false)} className="flex items-center gap-3 rounded-xl border border-stone-200 bg-white p-2 transition hover:border-amber-600 dark:border-stone-700 dark:bg-stone-900">
                        {l.images?.[0] ? <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg"><Image src={l.images[0]} alt="" fill sizes="48px" className="object-cover" /></span> : null}
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-semibold">{l.title}</span>
                          <span className="block text-xs font-bold text-amber-700 dark:text-amber-400">{formatPrice(l.price)} · {l.location}</span>
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {isLoading && <p className="text-sm text-stone-500">Bechedaw Assistant is checking real listings…</p>}
            {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
            <div ref={endRef} />
          </div>
          <form onSubmit={handleSubmit} className="flex gap-2 border-t border-stone-200 p-3 dark:border-stone-700">
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask about products, prices, selling…" aria-label="Message Bechedaw Assistant" className="min-w-0 flex-1 rounded-xl border border-stone-300 px-3 py-2 text-sm outline-none focus:border-amber-600 dark:border-stone-700 dark:bg-stone-900" />
            <button type="submit" disabled={!input.trim() || isLoading} aria-label="Send message" className="rounded-xl bg-amber-700 px-3.5 py-2 text-sm font-semibold text-white disabled:opacity-50"><Send size={16} /></button>
          </form>
        </section>
      )}
      <button type="button" onClick={() => setIsOpen((o) => !o)} aria-label="Chat with Bechedaw Assistant" className="fixed bottom-4 right-4 z-50 inline-flex items-center gap-2 rounded-full bg-stone-900 px-5 py-3 font-medium text-white shadow-lg transition hover:bg-amber-700 dark:bg-amber-100 dark:text-stone-900">
        <MessageCircle size={18} /> {isOpen ? "Close chat" : "Bechedaw Assistant"}
      </button>
    </>
  );
}
