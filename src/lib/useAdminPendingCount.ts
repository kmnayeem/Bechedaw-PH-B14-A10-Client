"use client";

import { useEffect, useState } from "react";
import { api, API_URL } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

export function useAdminPendingCount(enabled: boolean) {
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    if (!enabled) {
      setPendingCount(0);
      return;
    }

    let cancelled = false;
    let source: EventSource | null = null;
    let pollTimer: ReturnType<typeof setInterval> | null = null;

    async function fetchCount() {
      try {
        const res = await api.get<{ pendingCount: number }>(
          "/api/admin/listings/pending-count",
        );
        if (!cancelled && typeof res.pendingCount === "number") {
          setPendingCount(Math.max(0, res.pendingCount));
        }
      } catch {
        // Ignore transient polling errors.
      }
    }

    async function connectStream() {
      await fetchCount();
      try {
        const { data } = await authClient.token();
        if (!data?.token || cancelled) return;

        const url = `${API_URL}/api/admin/listings/pending-stream?token=${encodeURIComponent(data.token)}`;
        source = new EventSource(url);

        source.onmessage = (event) => {
          try {
            const payload = JSON.parse(event.data) as { pendingCount?: number };
            if (!cancelled && typeof payload.pendingCount === "number") {
              setPendingCount(Math.max(0, payload.pendingCount));
            }
          } catch {
            // Ignore malformed keep-alive frames.
          }
        };

        source.onerror = () => {
          source?.close();
          source = null;
          if (!pollTimer && !cancelled) {
            pollTimer = setInterval(fetchCount, 10000);
          }
        };
      } catch {
        if (!pollTimer && !cancelled) {
          pollTimer = setInterval(fetchCount, 10000);
        }
      }
    }

    connectStream();

    return () => {
      cancelled = true;
      source?.close();
      if (pollTimer) clearInterval(pollTimer);
    };
  }, [enabled]);

  return pendingCount;
}
