import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

function resolveClientBaseUrl(): string | undefined {
  const configured = (process.env.NEXT_PUBLIC_BETTER_AUTH_URL || "").trim().replace(/\/$/, "");
  if (typeof window !== "undefined") {
    const isLocalHost = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";
    if (!isLocalHost && (!configured || configured.includes("localhost"))) {
      return window.location.origin;
    }
    return configured || window.location.origin;
  }
  return configured || undefined;
}

export const authClient = createAuthClient({
  baseURL: resolveClientBaseUrl(),

  plugins: [jwtClient()],
});

export const {
  signIn,
  signUp,
  signOut,
  useSession,
} = authClient;

// Validate internal redirect paths so open redirects to external sites are blocked.
export function getSafeReturnPath(
  rawPath?: string | null,
  fallback = "/"
): string {
  const value = (rawPath || "").trim();
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) {
    return fallback;
  }
  return value;
}