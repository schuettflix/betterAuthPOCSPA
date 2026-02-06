import { useState, useEffect } from "react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

interface Member {
  id: string;
  name: string;
  email: string;
  role: string;
}

export function DispatcherDashboard() {
  const { activeOrg, role, session } = useOrganization();
  const { jobs, isLoading, error, assignJob, unassignJob } = useJobs();
  const [members, setMembers] = useState<Member[]>([]);
  const [selectedDriver, setSelectedDriver] = useState<Record<string, string>>({});
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchMembers() {
      try {
        const res = await fetch(`${API_URL}/api/jobs/members`, {
          credentials: "include",
        });
        if (res.ok) {
          const data = await res.json();
          setMembers(data.members);
        }
      } catch {
        // Silently fail - members list is optional
      }
    }
    if (activeOrg) {
      fetchMembers();
    }
  }, [activeOrg]);

  const handleAssign = async (job: Job) => {
    const driverId = selectedDriver[job.id];
    if (!driverId) return;

    setActionError(null);
    try {
      await assignJob(job.id, driverId);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Failed to assign");
    }
  };

  const handleUnassign = async (job: Job) => {
    setActionError(null);
    try {
      await unassignJob(job.id);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Failed to unassign");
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

  return (
    <div className="mx-auto max-w-5xl p-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Dispatcher Dashboard</h1>
        <p className="text-muted-foreground">
          {activeOrg?.name} - {role === "owner" ? "Owner" : "Dispatcher"}
        </p>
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
      ) : jobs.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center">
            <p className="text-muted-foreground">No jobs available.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {jobs.map((job) => (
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

                <div className="flex items-center gap-4">
                  {job.assignedTo ? (
                    <div className="flex items-center gap-2">
                      <span className="text-sm">
                        Assigned to: <strong>{job.assignedTo.name}</strong>
                      </span>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleUnassign(job)}
                      >
                        Unassign
                      </Button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <Select
                        value={selectedDriver[job.id] || ""}
                        onValueChange={(val) =>
                          setSelectedDriver((prev) => ({ ...prev, [job.id]: val }))
                        }
                      >
                        <SelectTrigger className="w-[200px]">
                          <SelectValue placeholder="Select driver" />
                        </SelectTrigger>
                        <SelectContent>
                          {members.map((member) => (
                            <SelectItem key={member.id} value={member.id}>
                              {member.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Button
                        size="sm"
                        onClick={() => handleAssign(job)}
                        disabled={!selectedDriver[job.id]}
                      >
                        Assign
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
