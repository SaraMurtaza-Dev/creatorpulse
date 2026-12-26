"use client";

import { CheckCircle2, Loader2, Sparkles, X, XCircle } from "lucide-react";
import { useAiTasks } from "./ai-task-context";

/**
 * Persistent bottom-right floating AI Progress Dock (NFR-01).
 * Stays visible across dashboard navigation while background AI jobs stream real-time progress.
 */
export function AiProgressDock() {
  const { jobs, dismissJob } = useAiTasks();

  if (jobs.length === 0) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-[120] w-[340px] max-w-[calc(100vw-2rem)] space-y-2.5"
    >
      {jobs.map((job) => {
        const isActive = job.status === "queued" || job.status === "running";
        const isDone = job.status === "completed";
        const isFailed = job.status === "failed";

        return (
          <div
            key={job.job_id}
            className="rounded-2xl border border-primary/25 bg-card/95 backdrop-blur-md p-4 shadow-xl space-y-2.5"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                {isActive && <Loader2 className="w-4 h-4 text-primary animate-spin shrink-0" />}
                {isDone && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                {isFailed && <XCircle className="w-4 h-4 text-rose-600 shrink-0" />}
                <p className="text-xs font-bold text-foreground truncate">{job.title}</p>
              </div>
              <button
                type="button"
                onClick={() => dismissJob(job.job_id)}
                aria-label={`Dismiss ${job.title}`}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Real-Time Progress Bar */}
            <div className="space-y-1">
              <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    isFailed ? "bg-rose-500" : isDone ? "bg-emerald-500" : "bg-primary"
                  }`}
                  style={{ width: `${Math.min(100, Math.max(isActive ? 8 : 0, job.percent))}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                <span className="truncate pr-2">
                  {isActive
                    ? job.current_item || "Processing asynchronously..."
                    : isDone
                    ? job.summary || "Completed"
                    : job.error || "Task failed"}
                </span>
                <span className="font-mono font-semibold text-foreground shrink-0">
                  {job.completed + job.failed}/{job.total} · {job.percent}%
                </span>
              </div>
            </div>

            {isActive && (
              <p className="text-[10px] text-primary/80 flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                Running asynchronously — navigate freely without interrupting.
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
