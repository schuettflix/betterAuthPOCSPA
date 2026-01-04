import { useSession } from "@/lib/auth-client";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function Dashboard() {
  const { data: session } = useSession();

  return (
    <div className="mx-auto max-w-5xl p-4 py-8">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Dashboard</CardTitle>
          <CardDescription>Welcome to your account</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">Name</p>
            <p className="font-medium">{session?.user.name}</p>
          </div>
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">Email</p>
            <p className="font-medium">{session?.user.email}</p>
          </div>
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">User ID</p>
            <p className="font-mono text-sm">{session?.user.id}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
