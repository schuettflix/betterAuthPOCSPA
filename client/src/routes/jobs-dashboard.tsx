import { useOrganization } from "@/lib/use-organization";
import { DispatcherDashboard } from "@/components/dispatcher-dashboard";
import { DriverDashboard } from "@/components/driver-dashboard";
import { OrgSelector } from "@/components/org-selector";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function JobsDashboard() {
  const { activeOrg, role, isPending, organizations } = useOrganization();

  if (isPending) {
    return (
      <div className="mx-auto max-w-5xl p-4 py-8">
        <p>Loading...</p>
      </div>
    );
  }

  // No organization selected - show selector
  if (!activeOrg) {
    return (
      <div className="mx-auto max-w-5xl p-4 py-8">
        <Card className="w-full max-w-md mx-auto">
          <CardHeader>
            <CardTitle>Select Organization</CardTitle>
            <CardDescription>
              Choose an organization to view jobs
            </CardDescription>
          </CardHeader>
          <CardContent>
            {organizations.length === 0 ? (
              <p className="text-muted-foreground text-sm">
                You are not a member of any organization.
              </p>
            ) : (
              <OrgSelector />
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  // Role-based dashboard rendering
  switch (role) {
    case "owner":
    case "dispatcher":
      return <DispatcherDashboard />;
    case "driver":
      return <DriverDashboard />;
    default:
      return (
        <div className="mx-auto max-w-5xl p-4 py-8">
          <Card>
            <CardHeader>
              <CardTitle>Unknown Role</CardTitle>
              <CardDescription>
                Your role "{role}" is not recognized.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      );
  }
}
