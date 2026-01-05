import { useState } from "react";
import { useSession } from "@/lib/auth-client";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function BackendTest() {
  const { data: session } = useSession();
  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFetchBackendData = async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const data = await api.fetchBackendData();
      setResult(JSON.stringify(data, null, 2));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl p-4 py-8 space-y-6">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle>Backend API Test</CardTitle>
          <CardDescription>
            Test JWT authentication with your backend service
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">Current User</p>
            <p className="font-medium">{session?.user.email}</p>
          </div>

          <Button onClick={handleFetchBackendData} disabled={loading}>
            {loading ? "Loading..." : "Fetch Backend Data"}
          </Button>

          {error && (
            <div className="mt-4 p-4 bg-destructive/10 border border-destructive rounded-md">
              <p className="text-sm text-destructive font-medium">Error</p>
              <p className="text-sm text-destructive">{error}</p>
            </div>
          )}

          {result && (
            <div className="mt-4 p-4 bg-muted rounded-md">
              <p className="text-sm font-medium mb-2">Response</p>
              <pre className="text-sm overflow-auto whitespace-pre-wrap">
                {result}
              </pre>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle>How It Works</CardTitle>
          <CardDescription>JWT authentication flow</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>1. You're authenticated via Better Auth (session cookie)</p>
          <p>2. When you click the button, we call `authClient.token()` to get a fresh JWT</p>
          <p>3. The JWT is sent in the `Authorization: Bearer` header</p>
          <p>4. Your backend verifies the JWT using Better Auth's JWKS endpoint</p>
          <p className="text-xs mt-4">
            JWKS URL: <code>{import.meta.env.VITE_API_URL || "http://localhost:3000"}/.well-known/jwks.json</code>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
