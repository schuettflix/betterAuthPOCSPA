import { useState } from "react";
import { useOrganization } from "@/lib/use-organization";
import { useJobs, Job } from "@/lib/use-jobs";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function DriverDashboard() {
  const { activeOrg, session } = useOrganization();
  const { jobs, isLoading, error, assignJob } = useJobs();
  const [actionError, setActionError] = useState<string | null>(null);

  const handleSelfAssign = async (job: Job) => {
    if (!session?.user.id) return;

    setActionError(null);
    try {
      await assignJob(job.id, session.user.id);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Failed to assign");
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "unassigned":
        return <Badge variant="secondary">Unassigned</Badge>;
      case "assigned":
        return <Badge variant="default">Assigned</Badge>;
      case "in_progress":
        return <Badge className="bg-yellow-500">In Progress</Badge>;
      case "completed":
        return <Badge className="bg-green-500">Completed</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  // Separate jobs into my jobs and available jobs
  const myJobs = jobs.filter((j) => j.assignedToId === session?.user.id);
  const availableJobs = jobs.filter((j) => j.status === "unassigned");

  return (
    <div className="mx-auto max-w-5xl p-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Driver Dashboard</h1>
        <p className="text-muted-foreground">{activeOrg?.name}</p>
        <p className="text-sm text-muted-foreground">
          Logged in as: {session?.user.name}
        </p>
      </div>

      {actionError && (
        <div className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-500">
          {actionError}
        </div>
      )}

      {isLoading ? (
        <p>Loading jobs...</p>
      ) : error ? (
        <p className="text-red-500">{error}</p>
      ) : (
        <div className="space-y-8">
          {/* My Jobs Section */}
          <div>
            <h2 className="mb-4 text-lg font-semibold">My Jobs</h2>
            {myJobs.length === 0 ? (
              <Card>
                <CardContent className="py-6 text-center">
                  <p className="text-muted-foreground">
                    No jobs assigned to you yet.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {myJobs.map((job) => (
                  <Card key={job.id}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-lg">{job.title}</CardTitle>
                          <CardDescription>{job.pickupLocation}</CardDescription>
                        </div>
                        {getStatusBadge(job.status)}
                      </div>
                    </CardHeader>
                    {job.description && (
                      <CardContent>
                        <p className="text-sm text-muted-foreground">
                          {job.description}
                        </p>
                      </CardContent>
                    )}
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Available Jobs Section */}
          <div>
            <h2 className="mb-4 text-lg font-semibold">Available Jobs</h2>
            {availableJobs.length === 0 ? (
              <Card>
                <CardContent className="py-6 text-center">
                  <p className="text-muted-foreground">
                    No jobs available to pick up.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {availableJobs.map((job) => (
                  <Card key={job.id}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-lg">{job.title}</CardTitle>
                          <CardDescription>{job.pickupLocation}</CardDescription>
                        </div>
                        {getStatusBadge(job.status)}
                      </div>
                    </CardHeader>
                    <CardContent>
                      {job.description && (
                        <p className="mb-4 text-sm text-muted-foreground">
                          {job.description}
                        </p>
                      )}
                      <Button size="sm" onClick={() => handleSelfAssign(job)}>
                        Pick Up Job
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
