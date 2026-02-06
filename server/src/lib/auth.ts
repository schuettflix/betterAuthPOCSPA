import { hash, verify } from '@node-rs/argon2'
import { betterAuth } from 'better-auth'
import { APIError, createAuthMiddleware } from 'better-auth/api'
import { prismaAdapter } from 'better-auth/adapters/prisma'
import { jwt, openAPI, organization, username } from 'better-auth/plugins'

import { prisma } from '../db/index.js'
import { ac, dispatcher, driver, owner } from './permissions.js'

/**
 * Argon2i configuration matching Symfony's default settings
 * This allows migrated users to log in with their existing passwords
 */
const argon2iConfig = {
  algorithm: 1, // Argon2i (0 = Argon2d, 1 = Argon2i, 2 = Argon2id)
  memoryCost: 65536, // 64 MiB (Symfony default)
  timeCost: 4, // 4 iterations (Symfony default)
  parallelism: 1, // 1 thread
}

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: 'postgresql',
  }),

  // Email and password authentication
  emailAndPassword: {
    enabled: true,
    password: {
      hash: async (password: string): Promise<string> => {
        // Hash new passwords with Argon2i
        return await hash(password, argon2iConfig)
      },
      verify: async (data: { hash: string; password: string }): Promise<boolean> => {
        try {
          // Verify against Argon2i hash (works with migrated passwords)
          return await verify(data.hash, data.password)
        } catch {
          return false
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

  // Advanced settings for cross-origin cookies (needed for POC testing)
  advanced: {
    defaultCookieAttributes: {
      sameSite: 'none',
      secure: true,
    },
  },

  // Security settings
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL,

  // Trusted origins for CORS (comma-separated in env)
  trustedOrigins: process.env.TRUSTED_ORIGINS?.split(',') || ['http://localhost:5173'],

  // Custom user fields
  user: {
    additionalFields: {
      sflxId: {
        type: 'string',
        required: false,
        fieldName: 'sflxId',
      },
    },
  },

  // Plugins
  plugins: [
    openAPI(),
    username({
      minUsernameLength: 1,
      maxUsernameLength: 30,
      usernameValidator: (username) => {
        // No spaces allowed
        if (/\s/.test(username)) {
          return false
        }
        // Only alphanumeric, underscores, and dashes
        return /^[a-zA-Z0-9_-]+$/.test(username)
      },
    }),
    organization({
      ac,
      roles: {
        owner,
        dispatcher,
        driver,
      },
    }),
    jwt({
      jwt: {
        issuer: process.env.BETTER_AUTH_URL,
        audience: process.env.BETTER_AUTH_URL,
        expiresIn: '15m', // 15 minutes
        definePayload: async ({ user }) => ({
          sub: user.id,
          email: user.email,
          name: user.name,
          sflx_user_id: (user as { sflxId?: string }).sflxId || user.id,
        }),
      },
    }),
  ],

  // Hooks
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      // Auto-generate email from username for sign-up
      if (ctx.path === '/sign-up/email') {
        const username = ctx.body?.username

        // Username is required
        if (!username) {
          throw new APIError('BAD_REQUEST', {
            message: 'Username is required',
          })
        }

        return {
          context: {
            ...ctx,
            body: {
              ...ctx.body,
              // Auto-generate email from username
              email: `${username}@schuettflix.com`,
            },
          },
        }
      }
    }),
  },
})

export type Auth = typeof auth
