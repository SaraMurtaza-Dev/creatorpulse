"use client";

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { fetchAiJob, fetchAiJobs, startAsyncBrandFitBatch } from "@/lib/api";
import { AiJobOut } from "@/lib/schemas";

interface AiTaskContextValue {
  jobs: AiJobOut[];
  dismissJob: (jobId: string) => void;
  startBrandFitBatchJob: (
    campaignId: number,
    creatorIds: number[],
    onComplete?: () => void
  ) => Promise<AiJobOut | null>;
}

const AiTaskContext = createContext<AiTaskContextValue | null>(null);

export function AiTaskProvider({ children }: { children: React.ReactNode }) {
  const [jobs, setJobs] = useState<AiJobOut[]>([]);
  const [dismissedIds, setDismissedIds] = useState<Set<string>>(new Set());
  const completionCallbacks = useRef<Record<string, () => void>>({});
  const notifiedIds = useRef<Set<string>>(new Set());

  // Initial load of any active/recent jobs
  useEffect(() => {
    fetchAiJobs()
      .then((list: AiJobOut[]) => {
        if (Array.isArray(list)) {
          const active = list.filter((j) => j.status === "queued" || j.status === "running");
          if (active.length > 0) setJobs(active);
        }
      })
      .catch(() => {});
  }, []);

  // Poll any active jobs every 800ms without blocking navigation (NFR-01)
  useEffect(() => {
    const activeJobs = jobs.filter((j) => j.status === "queued" || j.status === "running");
    if (activeJobs.length === 0) return;

    const timer = setInterval(async () => {
      const updates = await Promise.all(
        activeJobs.map((j) => fetchAiJob(j.job_id).catch(() => j))
      );

      setJobs((prev) =>
        prev.map((existing) => {
          const updated = updates.find((u: AiJobOut) => u.job_id === existing.job_id);
          if (!updated) return existing;

          if (
            (updated.status === "completed" || updated.status === "failed") &&
            !notifiedIds.current.has(updated.job_id)
          ) {
            notifiedIds.current.add(updated.job_id);
            if (updated.status === "completed") {
              toast.success(updated.summary || `${updated.title} completed.`);
              completionCallbacks.current[updated.job_id]?.();
              delete completionCallbacks.current[updated.job_id];
            } else {
              toast.error(updated.error || `${updated.title} failed.`);
            }
          }
          return updated;
        })
      );
    }, 800);

    return () => clearInterval(timer);
  }, [jobs]);

  const dismissJob = useCallback((jobId: string) => {
    setDismissedIds((prev) => new Set(prev).add(jobId));
  }, []);

  const startBrandFitBatchJob = useCallback(
    async (campaignId: number, creatorIds: number[], onComplete?: () => void) => {
      try {
        const created: AiJobOut = await startAsyncBrandFitBatch(campaignId, creatorIds);
        if (onComplete) {
          completionCallbacks.current[created.job_id] = onComplete;
        }
        setJobs((prev) => [created, ...prev.filter((j) => j.job_id !== created.job_id)].slice(0, 5));
        toast.info("AI Brand-Fit batch running in background — you can navigate freely while it completes.");
        return created;
      } catch (err: any) {
        toast.error(err.message || "Failed to start background Brand-Fit job");
        return null;
      }
    },
    []
  );

  const visibleJobs = jobs.filter((j) => !dismissedIds.has(j.job_id));

  return (
    <AiTaskContext.Provider value={{ jobs: visibleJobs, dismissJob, startBrandFitBatchJob }}>
      {children}
    </AiTaskContext.Provider>
  );
}

export function useAiTasks() {
  const ctx = useContext(AiTaskContext);
  if (!ctx) {
    throw new Error("useAiTasks must be used inside AiTaskProvider");
  }
  return ctx;
}
