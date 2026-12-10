import type {
  IssueSeverity,
  IssueStatus,
  ProjectStatus,
  ProjectType,
  TaskStatus,
} from "@/db/schema";

export const PROJECT_TYPE_LABEL: Record<ProjectType, string> = {
  rooftop: "Rooftop",
  ground_mounted: "Ground-mounted",
};

export const PROJECT_STATUS_LABEL: Record<ProjectStatus, string> = {
  draft: "Draft",
  active: "Active",
  on_hold: "On hold",
  completed: "Completed",
};

export const TASK_STATUS_LABEL: Record<TaskStatus, string> = {
  not_started: "Not started",
  in_progress: "In progress",
  blocked: "Blocked",
  done: "Done",
};

export const SEVERITY_LABEL: Record<IssueSeverity, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
  critical: "Critical",
};

export const ISSUE_STATUS_LABEL: Record<IssueStatus, string> = {
  open: "Open",
  in_progress: "In progress",
  resolved: "Resolved",
  closed: "Closed",
};

/** Today as YYYY-MM-DD in server local time. */
export function today(): string {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

export function formatDate(value: string | Date | null | undefined): string {
  if (!value) return "—";
  const d =
    typeof value === "string" ? new Date(value.length === 10 ? `${value}T00:00:00` : value) : value;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export function formatDateTime(value: Date | string | null | undefined): string {
  if (!value) return "—";
  const d = typeof value === "string" ? new Date(value) : value;
  return d.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Weighted project progress from validated task progress. */
export function weightedProgress(tasks: { progress: number; weight: number }[]): number {
  const total = tasks.reduce((sum, t) => sum + t.weight, 0);
  if (total === 0) return 0;
  return Math.round(tasks.reduce((sum, t) => sum + t.weight * t.progress, 0) / total);
}

export function isLate(
  task: { dueDate: string | null; status: TaskStatus },
  on = today(),
): boolean {
  return task.status !== "done" && !!task.dueDate && task.dueDate < on;
}
