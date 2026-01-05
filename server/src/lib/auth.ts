import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { jwt } from "better-auth/plugins";
import { prisma } from "../db";
import { hash, verify } from "@node-rs/argon2";

/**
 * Argon2i configuration matching Symfony's default settings
 * This allows migrated users to log in with their existing passwords
 */
const argon2iConfig = {
  algorithm: 1, // Argon2i (0 = Argon2d, 1 = Argon2i, 2 = Argon2id)
  memoryCost: 65536, // 64 MiB (Symfony default)
  timeCost: 4, // 4 iterations (Symfony default)
  parallelism: 1, // 1 thread
};

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),

  // Email and password authentication
  emailAndPassword: {
    enabled: true,
    password: {
      hash: async (password: string): Promise<string> => {
        // Hash new passwords with Argon2i
        return await hash(password, argon2iConfig);
      },
      verify: async (data: { hash: string; password: string }): Promise<boolean> => {
        try {
          // Verify against Argon2i hash (works with migrated passwords)
          return await verify(data.hash, data.password);
        } catch {
          return false;
        }
      },
    },
  },

  // Session configuration
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // Update session every 1 day
    cookieCache: {
      enabled: true,
      maxAge: 5 * 60, // 5 minutes
    },
  },

  // Security settings
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL,

  // Trusted origins for CORS
  trustedOrigins: ["http://localhost:5173"],

  // Custom user fields
  user: {
    additionalFields: {
      sflxId: {
        type: "string",
        required: false,
        fieldName: "sflxId",
      },
    },
  },

  // Plugins
  plugins: [
    jwt({
      jwt: {
        expiresIn: "15m", // 15 minutes
        definePayload: async ({ user }) => ({
          sub: user.id,
          email: user.email,
          name: user.name,
          sflx_id: (user as { sflxId?: string }).sflxId || user.id,
        }),
      },
    }),
  ],
});

export type Auth = typeof auth;
