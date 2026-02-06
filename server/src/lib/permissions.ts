import { createAccessControl } from "better-auth/plugins/access";
import {
  defaultStatements,
  adminAc,
} from "better-auth/plugins/organization/access";

/**
 * Custom permissions for the truck dispatch system
 *
 * Resources:
 * - job: Truck pickup jobs
 *
 * Actions:
 * - view: Can see job listings
 * - assign: Can assign jobs to any driver
 * - self-assign: Can only assign jobs to themselves
 */
const statement = {
  ...defaultStatements,
  job: ["view", "assign", "self-assign"],
} as const;

export const ac = createAccessControl(statement);

/**
 * Roles:
 *
 * - owner: Organization owner (full access)
 * - admin: Platform admin (full access across all orgs) - we'll handle this separately
 * - dispatcher: Can view jobs and assign to any driver
 * - driver: Can view jobs and only self-assign
 */

// Owner has full control
export const owner = ac.newRole({
  ...adminAc.statements,
  job: ["view", "assign", "self-assign"],
});

// Dispatcher can view and assign jobs to anyone
export const dispatcher = ac.newRole({
  job: ["view", "assign"],
});

// Driver can only view and self-assign
export const driver = ac.newRole({
  job: ["view", "self-assign"],
});
