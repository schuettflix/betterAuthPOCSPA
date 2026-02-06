import { useListOrganizations, organization } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";

export function OrgSelector() {
  const { data: orgs, isPending } = useListOrganizations();

  if (isPending) {
    return <p className="text-sm text-muted-foreground">Loading organizations...</p>;
  }

  if (!orgs || orgs.length === 0) {
    return <p className="text-sm text-muted-foreground">No organizations available.</p>;
  }

  const handleSelect = async (orgId: string) => {
    await organization.setActive({ organizationId: orgId });
  };

  return (
    <div className="space-y-2">
      {orgs.map((org) => (
        <Button
          key={org.id}
          variant="outline"
          className="w-full justify-start"
          onClick={() => handleSelect(org.id)}
        >
          {org.name}
        </Button>
      ))}
    </div>
  );
}
