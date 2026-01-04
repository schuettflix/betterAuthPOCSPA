import { Link } from "react-router-dom";
import { useSession } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";

export function Home() {
  const { data: session } = useSession();

  return (
    <div className="flex flex-col items-center justify-center py-20">
      <h1 className="text-4xl font-bold">Better Auth POC</h1>
      <p className="mt-4 text-lg text-muted-foreground">
        Authentication with Argon2i password hash migration support
      </p>
      <div className="mt-8">
        {session ? (
          <Button asChild>
            <Link to="/dashboard">Go to Dashboard</Link>
          </Button>
        ) : (
          <Button asChild>
            <Link to="/sign-in">Sign In</Link>
          </Button>
        )}
      </div>
    </div>
  );
}
