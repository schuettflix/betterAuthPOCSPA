import { useActiveOrganization, useListOrganizations, useSession } from "./auth-client";

export type UserRole = "owner" | "dispatcher" | "driver" | null;

export function useOrganization() {
  const { data: session, isPending: sessionPending } = useSession();
  const { data: activeOrg, isPending: orgPending } = useActiveOrganization();
  const { data: orgList, isPending: listPending } = useListOrganizations();

  const isPending = sessionPending || orgPending || listPending;

  // Find the current user's member record in the organization
  const currentUserMember = activeOrg?.members?.find(
    (m) => m.userId === session?.user.id
  );

  // Get user's role in the active organization
  const role = (currentUserMember?.role as UserRole) ?? null;

  return {
    session,
    activeOrg: activeOrg ?? null,
    organizations: orgList ?? [],
    role,
    isPending,
    isAuthenticated: !!session,
    hasOrganization: !!activeOrg,
  };
}
