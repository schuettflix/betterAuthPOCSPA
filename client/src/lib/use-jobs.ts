import { useState, useEffect, useCallback } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

export interface Job {
  id: string;
  title: string;
  description: string | null;
  pickupLocation: string;
  status: string;
  organizationId: string;
  assignedToId: string | null;
  assignedTo: {
    id: string;
    name: string;
    email: string;
  } | null;
  createdAt: string;
  updatedAt: string;
}

export function useJobs() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchJobs = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_URL}/api/jobs`, {
        credentials: "include",
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to fetch jobs");
      }
      const data = await res.json();
      setJobs(data.jobs);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch jobs");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const assignJob = async (jobId: string, assignToUserId: string) => {
    const res = await fetch(`${API_URL}/api/jobs/${jobId}/assign`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ assignToUserId }),
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || "Failed to assign job");
    }
    await fetchJobs();
  };

  const unassignJob = async (jobId: string) => {
    const res = await fetch(`${API_URL}/api/jobs/${jobId}/unassign`, {
      method: "POST",
      credentials: "include",
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || "Failed to unassign job");
    }
    await fetchJobs();
  };

  return {
    jobs,
    isLoading,
    error,
    refetch: fetchJobs,
    assignJob,
    unassignJob,
  };
}
