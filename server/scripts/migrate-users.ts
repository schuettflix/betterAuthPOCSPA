/**
 * User Migration Script
 *
 * Migrates users from a legacy system (e.g., Symfony) into Better Auth's database,
 * preserving Argon2i password hashes.
 *
 * Usage: pnpm migrate:users
 *
 * TODO: Replace the hardcoded users array with data fetched from your legacy database.
 */

import { PrismaClient } from "@prisma/client";
import { randomUUID } from "crypto";

const prisma = new PrismaClient();

interface LegacyUser {
  email: string;
  name: string;
  passwordHash: string; // Argon2i hash from Symfony
  emailVerified?: boolean;
  createdAt?: string;
  sflxId: string; // Legacy system user ID
}

/**
 * Users to migrate.
 * TODO: Replace this with a database query to your legacy system.
 *
 * Example Argon2i hash below is for password "password123"
 */
const users: LegacyUser[] = [
  {
    email: "migrated.user@example.com",
    name: "Migrated User",
    passwordHash:
      "$argon2i$v=19$m=65536,t=4,p=1$zvsNvijcesIeUAE8cqkcKw$zx7If2kzZ0ENazG3Tz5YpeLN3HlPZO4f4r53k+dFKZY",
    emailVerified: true,
    createdAt: "2024-01-15T10:30:00Z",
    sflxId: "12345", // Legacy system ID
  },
  {
    email: "demo@example.com",
    name: "Demo User",
    passwordHash:
      "$argon2i$v=19$m=65536,t=4,p=1$zvsNvijcesIeUAE8cqkcKw$zx7If2kzZ0ENazG3Tz5YpeLN3HlPZO4f4r53k+dFKZY",
    emailVerified: true,
    sflxId: "67890", // Legacy system ID
  },
];

async function migrateUsers() {
  console.log("=".repeat(50));
  console.log("Better Auth - User Migration Script");
  console.log("=".repeat(50));
  console.log(`Found ${users.length} users to migrate\n`);

  let migrated = 0;
  let skipped = 0;
  let failed = 0;

  for (const legacyUser of users) {
    try {
      // Check if user already exists
      const existingUser = await prisma.user.findUnique({
        where: { email: legacyUser.email },
      });

      if (existingUser) {
        console.log(`SKIP: ${legacyUser.email} (already exists)`);
        skipped++;
        continue;
      }

      // Create user and account in a transaction
      const userId = randomUUID();
      const accountId = randomUUID();

      await prisma.$transaction([
        // Create the user record
        prisma.user.create({
          data: {
            id: userId,
            email: legacyUser.email,
            name: legacyUser.name,
            emailVerified: legacyUser.emailVerified ?? true,
            sflxId: legacyUser.sflxId,
            createdAt: legacyUser.createdAt
              ? new Date(legacyUser.createdAt)
              : new Date(),
            updatedAt: new Date(),
          },
        }),
        // Create the credential account with the password hash
        prisma.account.create({
          data: {
            id: accountId,
            accountId: userId,
            providerId: "credential",
            userId: userId,
            password: legacyUser.passwordHash,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        }),
      ]);

      console.log(`OK: ${legacyUser.email}`);
      migrated++;
    } catch (error) {
      console.error(`FAIL: ${legacyUser.email} - ${error}`);
      failed++;
    }
  }

  console.log("\n" + "=".repeat(50));
  console.log("Migration Complete");
  console.log("=".repeat(50));
  console.log(`Migrated: ${migrated}`);
  console.log(`Skipped:  ${skipped}`);
  console.log(`Failed:   ${failed}`);
  console.log("=".repeat(50));

  await prisma.$disconnect();
}

migrateUsers();
