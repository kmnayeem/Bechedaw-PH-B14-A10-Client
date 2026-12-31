// import { betterAuth } from "better-auth";
// import { jwt } from "better-auth/plugins";
// import { MongoClient } from "mongodb";
// import { mongodbAdapter } from "@better-auth/mongo-adapter";

// const mongoUri = process.env.MONGO_URI;

// if (!mongoUri) {
//   throw new Error("MONGO_URI is missing from environment variables.");
// }

// const client = new MongoClient(mongoUri);
// const db = client.db(process.env.MONGODB_DB_NAME || "bechedaw");

// export const auth = betterAuth({
//   baseURL: process.env.BETTER_AUTH_URL,
//   secret: process.env.BETTER_AUTH_SECRET,

//   database: mongodbAdapter(db, {
//     client,
//   }),

//   emailAndPassword: {
//     enabled: true,
//   },

//   socialProviders: {
//     google: {
//       clientId: process.env.GOOGLE_CLIENT_ID as string,
//       clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
//     },
//   },

//   session: {
//     cookieCache: {
//       enabled: true,
//       strategy: "jwt",
//       maxAge: 7 * 24 * 60 * 60,
//     },
//   },

//   plugins: [jwt()],
// });


// import { authClient } from "./auth-client";

// export const getTokenFromClient = async () => {
//   const { data } = await authClient.token();

//   const token = data?.token;

//   return token;
// };


import { betterAuth } from "better-auth";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

const mongoUri =
  process.env.MONGODB_URI || process.env.MONGO_URI;

if (!mongoUri) {
  throw new Error("MONGODB_URI is missing from environment variables.");
}

if (!process.env.BETTER_AUTH_URL) {
  throw new Error("BETTER_AUTH_URL is missing.");
}

if (!process.env.BETTER_AUTH_SECRET) {
  throw new Error("BETTER_AUTH_SECRET is missing.");
}

const hasGoogle = Boolean(
  process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
);

const client = new MongoClient(mongoUri);

const db = client.db(
  process.env.MONGODB_DB_NAME || "bechedaw"
);

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,

  secret: process.env.BETTER_AUTH_SECRET,

  database: mongodbAdapter(db, {
    client,
  }),

  emailAndPassword: {
    enabled: true,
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
            return { data: { ...user, role: "seller", sellerStatus: "pending", isBanned: false } };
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