import { PrismaClient } from "@prisma/client";
import { hash } from "@node-rs/argon2";
import { randomUUID } from "crypto";
import { auth } from "../src/lib/auth";

const prisma = new PrismaClient();

const argon2iConfig = {
  algorithm: 1 as const,
  memoryCost: 65536,
  timeCost: 4,
  parallelism: 1,
};

async function main() {
  console.log("🌱 Seeding demo data...\n");

  // Create demo users
  const passwordHash = await hash("password123", argon2iConfig);

  // User 1: Dispatcher (will be owner of the org)
  const dispatcherUser = await prisma.user.upsert({
    where: { email: "dispatcher@demo.com" },
    update: {},
    create: {
      id: randomUUID(),
      email: "dispatcher@demo.com",
      name: "Demo Dispatcher",
      emailVerified: true,
    },
  });

  await prisma.account.upsert({
    where: { id: `${dispatcherUser.id}-credential` },
    update: {},
    create: {
      id: `${dispatcherUser.id}-credential`,
      userId: dispatcherUser.id,
      accountId: dispatcherUser.id,
      providerId: "credential",
      password: passwordHash,
    },
  });

  console.log(`✓ Created dispatcher: ${dispatcherUser.email}`);

  // User 2: Driver 1
  const driver1User = await prisma.user.upsert({
    where: { email: "driver1@demo.com" },
    update: {},
    create: {
      id: randomUUID(),
      email: "driver1@demo.com",
      name: "John Driver",
      emailVerified: true,
    },
  });

  await prisma.account.upsert({
    where: { id: `${driver1User.id}-credential` },
    update: {},
    create: {
      id: `${driver1User.id}-credential`,
      userId: driver1User.id,
      accountId: driver1User.id,
      providerId: "credential",
      password: passwordHash,
    },
  });

  console.log(`✓ Created driver: ${driver1User.email}`);

  // User 3: Driver 2
  const driver2User = await prisma.user.upsert({
    where: { email: "driver2@demo.com" },
    update: {},
    create: {
      id: randomUUID(),
      email: "driver2@demo.com",
      name: "Jane Driver",
      emailVerified: true,
    },
  });

  await prisma.account.upsert({
    where: { id: `${driver2User.id}-credential` },
    update: {},
    create: {
      id: `${driver2User.id}-credential`,
      userId: driver2User.id,
      accountId: driver2User.id,
      providerId: "credential",
      password: passwordHash,
    },
  });

  console.log(`✓ Created driver: ${driver2User.email}`);

  // Check if organization already exists
  let org = await prisma.organization.findUnique({
    where: { slug: "acme-trucking" },
  });

  if (!org) {
    // Create organization using Better Auth API
    const createOrgResult = await auth.api.createOrganization({
      body: {
        name: "ACME Trucking",
        slug: "acme-trucking",
        userId: dispatcherUser.id,
      },
    });

    if (!createOrgResult) {
      throw new Error("Failed to create organization");
    }

    org = createOrgResult;
    console.log(`\n✓ Created organization: ${org.name}`);

    // Update the dispatcher's role from owner to dispatcher
    const dispatcherMember = await prisma.member.findFirst({
      where: {
        organizationId: org.id,
        userId: dispatcherUser.id,
      },
    });

    if (dispatcherMember) {
      await prisma.member.update({
        where: { id: dispatcherMember.id },
        data: { role: "dispatcher" },
      });
    }
  } else {
    console.log(`\n✓ Organization already exists: ${org.name}`);
  }

  // Add drivers as members using Better Auth API
  const existingDriver1Member = await prisma.member.findFirst({
    where: { organizationId: org.id, userId: driver1User.id },
  });

  if (!existingDriver1Member) {
    await auth.api.addMember({
      body: {
        userId: driver1User.id,
        organizationId: org.id,
        role: "driver",
      },
    });
    console.log(`✓ Added ${driver1User.name} as driver`);
  }

  const existingDriver2Member = await prisma.member.findFirst({
    where: { organizationId: org.id, userId: driver2User.id },
  });

  if (!existingDriver2Member) {
    await auth.api.addMember({
      body: {
        userId: driver2User.id,
        organizationId: org.id,
        role: "driver",
      },
    });
    console.log(`✓ Added ${driver2User.name} as driver`);
  }

  console.log(`✓ Added members to ${org.name}`);

  // Create sample jobs (clear existing and recreate)
  await prisma.job.deleteMany({
    where: { organizationId: org.id },
  });

  const jobs = [
    {
      title: "Pickup from Warehouse A",
      description: "Load 20 pallets of electronics",
      pickupLocation: "123 Industrial Blvd, Los Angeles, CA",
      status: "unassigned",
    },
    {
      title: "Delivery to Distribution Center",
      description: "Time-sensitive medical supplies",
      pickupLocation: "456 Medical Way, San Diego, CA",
      status: "unassigned",
    },
    {
      title: "Construction Equipment Haul",
      description: "Heavy machinery transport - requires flatbed",
      pickupLocation: "789 Construction Ave, Phoenix, AZ",
      status: "unassigned",
    },
    {
      title: "Grocery Store Restock",
      description: "Refrigerated goods - maintain cold chain",
      pickupLocation: "321 Fresh Foods Ln, Las Vegas, NV",
      status: "unassigned",
    },
    {
      title: "Furniture Store Delivery",
      description: "Handle with care - fragile items",
      pickupLocation: "654 Home Decor St, Denver, CO",
      status: "unassigned",
    },
  ];

  console.log(`\n✓ Creating ${jobs.length} sample jobs...`);

  for (const job of jobs) {
    await prisma.job.create({
      data: {
        id: randomUUID(),
        ...job,
        organizationId: org.id,
      },
    });
  }

  console.log(`✓ Created sample jobs`);

  console.log(`
╔══════════════════════════════════════════════════════════════╗
║                    Demo Data Created!                        ║
╠══════════════════════════════════════════════════════════════╣
║  Organization: ACME Trucking                                 ║
║                                                              ║
║  Login credentials (password: password123):                  ║
║  ─────────────────────────────────────────                   ║
║  • dispatcher@demo.com (Dispatcher - can assign to anyone)   ║
║  • driver1@demo.com (Driver - can only self-assign)          ║
║  • driver2@demo.com (Driver - can only self-assign)          ║
║                                                              ║
║  5 sample pickup jobs created                                ║
╚══════════════════════════════════════════════════════════════╝
`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
