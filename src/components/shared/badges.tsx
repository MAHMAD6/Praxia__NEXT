import {
  Ban,
  CircleCheck,
  CircleDashed,
  CircleDot,
  CirclePause,
  CircleX,
  Clock,
  Flag,
  FilePen,
  OctagonAlert,
  Signal,
  SignalHigh,
  SignalLow,
  SignalMedium,
  type LucideIcon,
} from "lucide-react";

import { Badge, type BadgeTone } from "@/components/ui/badge";
import type { IssueSeverity, IssueStatus, ProjectStatus, TaskStatus } from "@/db/schema";
import {
  ISSUE_STATUS_LABEL,
  PROJECT_STATUS_LABEL,
  SEVERITY_LABEL,
  TASK_STATUS_LABEL,
} from "@/lib/labels";

/* Status is never colour alone (Khitta T8): every badge has an icon and words. */

function make<K extends string>(
  styles: Record<K, { icon: LucideIcon; tone: BadgeTone }>,
  labels: Record<K, string>,
) {
  return function StatusBadge({ value, className }: { value: K; className?: string }) {
    const { icon: Icon, tone } = styles[value];
    return (
      <Badge tone={tone} className={className}>
        <Icon aria-hidden />
        {labels[value]}
      </Badge>
    );
  };
}

export const ProjectStatusBadge = make<ProjectStatus>(
  {
    draft: { icon: FilePen, tone: "dashed" },
    active: { icon: CircleDot, tone: "brand" },
    on_hold: { icon: CirclePause, tone: "warning" },
    completed: { icon: CircleCheck, tone: "verified" },
  },
  PROJECT_STATUS_LABEL,
);

export const TaskStatusBadge = make<TaskStatus>(
  {
    not_started: { icon: CircleDashed, tone: "neutral" },
    in_progress: { icon: Clock, tone: "brand" },
    blocked: { icon: Ban, tone: "danger" },
    done: { icon: CircleCheck, tone: "verified" },
  },
  TASK_STATUS_LABEL,
);

export const SeverityBadge = make<IssueSeverity>(
  {
    low: { icon: SignalLow, tone: "neutral" },
    medium: { icon: SignalMedium, tone: "warning" },
    high: { icon: SignalHigh, tone: "danger" },
    critical: { icon: OctagonAlert, tone: "danger" },
  },
  SEVERITY_LABEL,
);

export const IssueStatusBadge = make<IssueStatus>(
  {
    open: { icon: CircleDot, tone: "warning" },
    in_progress: { icon: Clock, tone: "brand" },
    resolved: { icon: CircleCheck, tone: "verified" },
    closed: { icon: CircleX, tone: "neutral" },
  },
  ISSUE_STATUS_LABEL,
);

export const DecisionBadge = make<"pending" | "approved" | "rejected">(
  {
    pending: { icon: Clock, tone: "warning" },
    approved: { icon: CircleCheck, tone: "verified" },
    rejected: { icon: CircleX, tone: "neutral" },
  },
  { pending: "Waiting for review", approved: "Approved", rejected: "Rejected" },
);

export function MilestoneBadge() {
  return (
    <Badge tone="brand">
      <Flag aria-hidden />
      Milestone
    </Badge>
  );
}

export function LateBadge() {
  return (
    <Badge tone="danger">
      <Clock aria-hidden />
      Late
    </Badge>
  );
}

export function ConfidenceBadge({ value }: { value: number }) {
  const tone: BadgeTone = value >= 75 ? "verified" : value >= 50 ? "warning" : "danger";
  return (
    <Badge tone={tone}>
      <Signal aria-hidden />
      {value}% confident
    </Badge>
  );
}
