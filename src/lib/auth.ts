import { betterAuth } from "better-auth";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

const mongoUri =
  process.env.MONGODB_URI || process.env.MONGO_URI;

if (!mongoUri) {
  throw new Error("MONGODB_URI is missing from environment variables.");
}

if (!process.env.BETTER_AUTH_SECRET) {
  throw new Error("BETTER_AUTH_SECRET is missing.");
}

function resolveAuthBaseUrl() {
  const configured = (process.env.BETTER_AUTH_URL || "").trim().replace(/\/$/, "");
  const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
  if (process.env.VERCEL === "1" && vercelHost && (!configured || configured.includes("localhost"))) {
    return `https://${vercelHost}`;
  }
  if (configured) return configured;
  if (vercelHost) return `https://${vercelHost}`;
  throw new Error("BETTER_AUTH_URL is missing.");
}

function getTrustedOrigins() {
  const origins = new Set<string>(["http://localhost:3000"]);
  for (const raw of [
    process.env.BETTER_AUTH_URL,
    process.env.NEXT_PUBLIC_BETTER_AUTH_URL,
    process.env.CLIENT_URL,
  ]) {
    if (raw) origins.add(raw.trim().replace(/\/$/, ""));
  }
  if (process.env.VERCEL_URL) origins.add(`https://${process.env.VERCEL_URL}`);
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    origins.add(`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`);
  }
  return Array.from(origins);
}

const hasGoogle = Boolean(
  process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
);

const globalForMongo = globalThis as unknown as { __bechedawAuthClient?: MongoClient };
const client =
  globalForMongo.__bechedawAuthClient ??
  new MongoClient(mongoUri, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
  });
if (!globalForMongo.__bechedawAuthClient) {
  globalForMongo.__bechedawAuthClient = client;
}

const db = client.db(
  process.env.MONGODB_DB_NAME || "bechedaw"
);

export const auth = betterAuth({
  baseURL: resolveAuthBaseUrl(),

  trustedOrigins: getTrustedOrigins(),

  secret: process.env.BETTER_AUTH_SECRET,

  database: mongodbAdapter(db, {
    client,
  }),

  emailAndPassword: {
    enabled: true,
    autoSignIn: false,
    minPasswordLength: 6,
    maxPasswordLength: 128,
  },

  socialProviders: hasGoogle
    ? {
        google: {
          clientId: process.env.GOOGLE_CLIENT_ID as string,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
        },
      }
    : undefined,

  user: {
    additionalFields: {
      role: { type: "string", required: false, defaultValue: "user", input: true },
      sellerStatus: { type: "string", required: false, input: false },
      profileImage: { type: "string", required: false, input: true },
      phone: { type: "string", required: false, input: true },
      address: { type: "string", required: false, input: true },
      businessName: { type: "string", required: false, input: true },
      businessDescription: { type: "string", required: false, input: true },
      isBanned: { type: "boolean", required: false, defaultValue: false, input: false },
    },
  },

  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          // Public registration can never create an admin. "seller" intent
          // starts as a pending seller; everything else is a buyer.
          if (user.role === "seller") {
            return { data: { ...user, role: "seller", sellerStatus: "approved", isBanned: false } };
          }
          return { data: { ...user, role: "user", sellerStatus: null, isBanned: false } };
        },
      },
      update: {
        before: async (user) => {
          // Privilege fields are server-managed (admin API / seller approval).
          const { role: _r, sellerStatus: _s, isBanned: _b, ...safe } = user as Record<string, unknown>;
          return { data: safe };
        },
      },
    },
    session: {
      create: {
        before: async (session) => {
          const { ObjectId } = await import("mongodb");
          const rawId = String(session.userId);
          const dbUser = ObjectId.isValid(rawId)
            ? await db.collection("user").findOne({ _id: new ObjectId(rawId) })
            : await db.collection("user").findOne({ id: rawId });
          if (dbUser?.isBanned) {
            throw new Error("This account has been banned.");
          }
          return { data: session };
        },
      },
    },
  },

  session: {
    cookieCache: {
      enabled: true,
      strategy: "jwt",
      maxAge: 7 * 24 * 60 * 60,
    },
  },

  plugins: [jwt()],
});