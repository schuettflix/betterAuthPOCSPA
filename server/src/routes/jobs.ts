import { Hono } from "hono";
import { prisma } from "../db/index.js";
import { auth } from "../lib/auth.js";

const jobs = new Hono();

// Middleware to get session and active organization
async function getSessionWithOrg(req: Request) {
const session = await auth.api.getSession({ headers: req.headers });
  if (!session) return null;

  const activeOrgId = session.session.activeOrganizationId;
  if (!activeOrgId) return { session, org: null, member: null };

  // Get the member record to check role
  const member = await prisma.member.findFirst({
    where: {
      userId: session.user.id,
      organizationId: activeOrgId,
    },
  });

  return { session, org: activeOrgId, member };
}

// GET /api/jobs - List jobs for the current organization
jobs.get("/", async (c) => {
  const data = await getSessionWithOrg(c.req.raw);

  if (!data?.session) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  if (!data.org) {
    return c.json({ error: "No active organization" }, 400);
  }

  if (!data.member) {
    return c.json({ error: "Not a member of this organization" }, 403);
  }

  // All roles can view jobs
  const jobsList = await prisma.job.findMany({
    where: { organizationId: data.org },
    include: {
      assignedTo: {
        select: { id: true, name: true, email: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return c.json({ jobs: jobsList });
});

// POST /api/jobs/:id/assign - Assign a job to a user
jobs.post("/:id/assign", async (c) => {
  const data = await getSessionWithOrg(c.req.raw);

  if (!data?.session) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  if (!data.org) {
    return c.json({ error: "No active organization" }, 400);
  }

  if (!data.member) {
    return c.json({ error: "Not a member of this organization" }, 403);
  }

  const jobId = c.req.param("id");
  const body = await c.req.json();
  const { assignToUserId } = body;

  // Get the job
  const job = await prisma.job.findFirst({
    where: { id: jobId, organizationId: data.org },
  });

  if (!job) {
    return c.json({ error: "Job not found" }, 404);
  }

  const role = data.member.role;
  const currentUserId = data.session.user.id;

  // Permission check
  // - owner/dispatcher: can assign to anyone (has "assign" permission)
  // - driver: can only self-assign (has "self-assign" but not "assign")
  if (role === "driver") {
    // Drivers can only assign to themselves
    if (assignToUserId !== currentUserId) {
      return c.json(
        { error: "Drivers can only assign jobs to themselves" },
        403
      );
    }
  } else if (role !== "owner" && role !== "dispatcher") {
    return c.json({ error: "Insufficient permissions" }, 403);
  }

  // Verify the target user is a member of the organization
  const targetMember = await prisma.member.findFirst({
    where: {
      userId: assignToUserId,
      organizationId: data.org,
    },
  });

  if (!targetMember) {
    return c.json({ error: "Target user is not a member of this organization" }, 400);
  }

  // Update the job
  const updatedJob = await prisma.job.update({
    where: { id: jobId },
    data: {
      assignedToId: assignToUserId,
      status: "assigned",
    },
    include: {
      assignedTo: {
        select: { id: true, name: true, email: true },
      },
    },
  });

  return c.json({ job: updatedJob });
});

// POST /api/jobs/:id/unassign - Unassign a job (dispatchers/owners only)
jobs.post("/:id/unassign", async (c) => {
  const data = await getSessionWithOrg(c.req.raw);

  if (!data?.session) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  if (!data.org) {
    return c.json({ error: "No active organization" }, 400);
  }

  if (!data.member) {
    return c.json({ error: "Not a member of this organization" }, 403);
  }

  const jobId = c.req.param("id");
  const role = data.member.role;

  // Only owner/dispatcher can unassign
  if (role !== "owner" && role !== "dispatcher") {
    return c.json({ error: "Insufficient permissions" }, 403);
  }

  const job = await prisma.job.findFirst({
    where: { id: jobId, organizationId: data.org },
  });

  if (!job) {
    return c.json({ error: "Job not found" }, 404);
  }

  const updatedJob = await prisma.job.update({
    where: { id: jobId },
    data: {
      assignedToId: null,
      status: "unassigned",
    },
  });

  return c.json({ job: updatedJob });
});

// GET /api/jobs/members - List members of the current organization (for assignment dropdown)
jobs.get("/members", async (c) => {
  const data = await getSessionWithOrg(c.req.raw);

  if (!data?.session) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  if (!data.org) {
    return c.json({ error: "No active organization" }, 400);
  }

  if (!data.member) {
    return c.json({ error: "Not a member of this organization" }, 403);
  }

  // Get all members with driver role (for assignment)
  const members = await prisma.member.findMany({
    where: {
      organizationId: data.org,
      role: "driver", // Only drivers can be assigned jobs
    },
    include: {
      user: {
        select: { id: true, name: true, email: true },
      },
    },
  });

  return c.json({
    members: members.map(m => ({
      id: m.user.id,
      name: m.user.name,
      email: m.user.email,
      role: m.role,
    }))
  });
});

export { jobs };
