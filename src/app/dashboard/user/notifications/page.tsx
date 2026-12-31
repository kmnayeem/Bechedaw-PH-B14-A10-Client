"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api, type NotificationItem } from "@/lib/api";
import { EmptyState, ErrorBox, btnGhost } from "@/components/ui";

export default function NotificationsPage() {
  const [items, setItems] = useState<NotificationItem[] | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  async function load() {
    try { const r = await api.get<{ notifications: NotificationItem[] }>("/api/notifications"); setItems(r.notifications); setError(""); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not load notifications."); }
  }
  useEffect(() => { load(); }, [attempt]);

  async function readAll() {
    try { await api.patch("/api/notifications/read-all", {}); load(); toast.success("All marked as read."); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Failed."); }
  }
  async function readOne(id: string) {
    try { await api.patch(`/api/notifications/${id}/read`, {}); setItems((v) => (v || []).map((n) => n._id === id ? { ...n, isRead: true } : n)); }
    catch { /* keep optimistic list */ }
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-2xl font-extrabold tracking-tight">Notifications</h1><p className="mt-1 text-sm text-stone-500">Seller decisions, listing moderation, orders, and payments.</p></div>
        <button onClick={readAll} className={btnGhost}>Mark all read</button>
      </div>
      {error ? <ErrorBox message={error} retry={() => setAttempt((a) => a + 1)} /> : !items ? <div className="h-48 animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" /> : items.length ? (
        <div className="space-y-3">
          {items.map((n) => (
            <button key={n._id} onClick={() => readOne(n._id)} className={`w-full rounded-2xl border p-4 text-left shadow-sm transition hover:border-amber-500 dark:border-stone-800 ${n.isRead ? "bg-white dark:bg-stone-900" : "border-amber-200 bg-amber-50 dark:bg-stone-900"}`}>
              <span className="flex items-center justify-between gap-3">
                <span className="font-semibold">{n.title}</span>
                {!n.isRead && <span className="h-2 w-2 shrink-0 rounded-full bg-amber-600" aria-label="Unread" />}
              </span>
              <span className="mt-1 block text-sm text-stone-600 dark:text-stone-300">{n.message}</span>
              <span className="mt-1 block text-xs text-stone-400">{n.createdAt ? new Date(n.createdAt).toLocaleString() : ""}</span>
            </button>
          ))}
        </div>
      ) : <EmptyState title="No notifications yet" text="Application decisions, listing updates, order and payment news will land here." />}
    </div>
  );
}
