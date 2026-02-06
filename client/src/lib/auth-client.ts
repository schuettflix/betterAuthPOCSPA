import { createAuthClient } from "better-auth/react";
import { jwtClient, organizationClient } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  // In production, use same origin. In dev, use VITE_API_URL if set.
  baseURL: import.meta.env.VITE_API_URL || "",
  plugins: [jwtClient(), organizationClient()],
});

export const {
  signIn,
  signUp,
  signOut,
  useSession,
  organization,
  useActiveOrganization,
  useListOrganizations,
} = authClient;
