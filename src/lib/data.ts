import "server-only";

import {
  and,
  asc,
  desc,
  eq,
  ilike,
  inArray,
  isNotNull,
  isNull,
  or,
  sql,
  type SQL,
} from "drizzle-orm";

import { getDb } from "@/db";
import {
  issues,
  projects,
  suggestions,
  tasks,
  updates,
  type Issue,
  type IssueSeverity,
  type IssueStatus,
  type Project,
  type ProjectStatus,
  type ProjectType,
  type Task,
} from "@/db/schema";
import { addDays } from "@/lib/templates";
import { isLate, today, weightedProgress } from "@/lib/labels";

export interface ProjectFilters {
  q?: string;
  type?: ProjectType;
  status?: ProjectStatus;
  archived?: boolean;
}

export interface ProjectRow extends Project {
  progress: number;
  lateTasks: number;
  openIssues: number;
  pendingReviews: number;
  nextMilestone: { name: string; dueDate: string | null } | null;
}

async function summarize(list: Project[]): Promise<ProjectRow[]> {
  if (list.length === 0) return [];
  const db = await getDb();
  const ids = list.map((p) => p.id);
  const [allTasks, openIssueCounts, pending] = await Promise.all([
    db.select().from(tasks).where(inArray(tasks.projectId, ids)),
    db
      .select({ projectId: issues.projectId, n: sql<number>`count(*)::int` })
      .from(issues)
      .where(and(inArray(issues.projectId, ids), inArray(issues.status, ["open", "in_progress"])))
      .groupBy(issues.projectId),
    db
      .select({ projectId: updates.projectId, n: sql<number>`count(*)::int` })
      .from(suggestions)
      .innerJoin(updates, eq(suggestions.updateId, updates.id))
      .where(and(inArray(updates.projectId, ids), eq(suggestions.decision, "pending")))
      .groupBy(updates.projectId),
  ]);
  const now = today();
  return list.map((p) => {
    const own = allTasks.filter((t) => t.projectId === p.id);
    const next = own
      .filter((t) => t.isMilestone && t.status !== "done")
      .sort((a, b) => (a.dueDate ?? "9").localeCompare(b.dueDate ?? "9"))[0];
    return {
      ...p,
      progress: weightedProgress(own),
      lateTasks: own.filter((t) => isLate(t, now)).length,
      openIssues: openIssueCounts.find((c) => c.projectId === p.id)?.n ?? 0,
      pendingReviews: pending.find((c) => c.projectId === p.id)?.n ?? 0,
      nextMilestone: next ? { name: next.name, dueDate: next.dueDate } : null,
    };
  });
}

export async function listProjects(filters: ProjectFilters = {}): Promise<ProjectRow[]> {
  const db = await getDb();
  const where: SQL[] = [
    filters.archived ? isNotNull(projects.archivedAt) : isNull(projects.archivedAt),
  ];
  if (filters.type) where.push(eq(projects.type, filters.type));
  if (filters.status) where.push(eq(projects.status, filters.status));
  if (filters.q) {
    const like = `%${filters.q.replace(/[%_]/g, "\\$&")}%`;
    where.push(
      or(
        ilike(projects.name, like),
        ilike(projects.code, like),
        ilike(projects.customer, like),
        ilike(projects.location, like),
      )!,
    );
  }
  const list = await db
    .select()
    .from(projects)
    .where(and(...where))
    .orderBy(desc(projects.updatedAt));
  return summarize(list);
}

export async function getProject(id: string): Promise<Project | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const db = await getDb();
  const [row] = await db.select().from(projects).where(eq(projects.id, id));
  return row ?? null;
}

export async function getProjectSummary(id: string): Promise<ProjectRow | null> {
  const project = await getProject(id);
  if (!project) return null;
  const [row] = await summarize([project]);
  return row ?? null;
}

export async function getTasks(projectId: string): Promise<Task[]> {
  const db = await getDb();
  return db
    .select()
    .from(tasks)
    .where(eq(tasks.projectId, projectId))
    .orderBy(asc(tasks.sortOrder), asc(tasks.dueDate));
}

export async function getTask(projectId: string, taskId: string): Promise<Task | null> {
  if (!/^[0-9a-f-]{36}$/i.test(taskId)) return null;
  const db = await getDb();
  const [row] = await db
    .select()
    .from(tasks)
    .where(and(eq(tasks.id, taskId), eq(tasks.projectId, projectId)));
  return row ?? null;
}

export interface IssueRow extends Issue {
  projectName: string;
  projectCode: string;
  taskName: string | null;
}

export async function listIssues(filters: {
  projectId?: string;
  severity?: IssueSeverity;
  status?: IssueStatus;
  openOnly?: boolean;
}): Promise<IssueRow[]> {
  const db = await getDb();
  // One project's register includes it even when archived; the portfolio list skips archived ones.
  const where: SQL[] = filters.projectId
    ? [eq(issues.projectId, filters.projectId)]
    : [isNull(projects.archivedAt)];
  if (filters.severity) where.push(eq(issues.severity, filters.severity));
  if (filters.status) where.push(eq(issues.status, filters.status));
  if (filters.openOnly) where.push(inArray(issues.status, ["open", "in_progress"]));
  const rows = await db
    .select({
      issue: issues,
      projectName: projects.name,
      projectCode: projects.code,
      taskName: tasks.name,
    })
    .from(issues)
    .innerJoin(projects, eq(issues.projectId, projects.id))
    .leftJoin(tasks, eq(issues.taskId, tasks.id))
    .where(and(...where))
    .orderBy(
      sql`case ${issues.severity} when 'critical' then 0 when 'high' then 1 when 'medium' then 2 else 3 end`,
      desc(issues.createdAt),
    );
  return rows.map((r) => ({
    ...r.issue,
    projectName: r.projectName,
    projectCode: r.projectCode,
    taskName: r.taskName,
  }));
}

export async function getIssue(projectId: string, issueId: string): Promise<Issue | null> {
  if (!/^[0-9a-f-]{36}$/i.test(issueId)) return null;
  const db = await getDb();
  const [row] = await db
    .select()
    .from(issues)
    .where(and(eq(issues.id, issueId), eq(issues.projectId, projectId)));
  return row ?? null;
}

export async function listUpdates(projectId?: string) {
  const db = await getDb();
  return db.query.updates.findMany({
    where: projectId ? eq(updates.projectId, projectId) : undefined,
    orderBy: desc(updates.createdAt),
    with: {
      project: { columns: { id: true, name: true, code: true } },
      suggestions: { with: { task: { columns: { name: true, status: true, progress: true } } } },
    },
    limit: projectId ? undefined : 100,
  });
}

export type UpdateWithSuggestions = Awaited<ReturnType<typeof listUpdates>>[number];

export async function pendingReviewCount(): Promise<number> {
  const db = await getDb();
  const [row] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(suggestions)
    .innerJoin(updates, eq(suggestions.updateId, updates.id))
    .innerJoin(projects, eq(updates.projectId, projects.id))
    .where(and(eq(suggestions.decision, "pending"), isNull(projects.archivedAt)));
  return row?.n ?? 0;
}

export interface TaskWithProject extends Task {
  projectName: string;
  projectCode: string;
}

/** Late tasks and upcoming milestones across active (non-archived) projects. */
export async function getDashboard() {
  const db = await getDb();
  const now = today();
  const horizon = addDays(now, 30);
  const projectRows = await listProjects({});
  const live = projectRows.filter((p) => p.status !== "completed");
  const liveIds = live.map((p) => p.id);

  const taskRows =
    liveIds.length === 0
      ? []
      : await db
          .select({ task: tasks, projectName: projects.name, projectCode: projects.code })
          .from(tasks)
          .innerJoin(projects, eq(tasks.projectId, projects.id))
          .where(inArray(tasks.projectId, liveIds))
          .orderBy(asc(tasks.dueDate));
  const all: TaskWithProject[] = taskRows.map((r) => ({
    ...r.task,
    projectName: r.projectName,
    projectCode: r.projectCode,
  }));

  const late = all.filter((t) => isLate(t, now));
  const milestones = all.filter(
    (t) =>
      t.isMilestone && t.status !== "done" && t.dueDate && t.dueDate >= now && t.dueDate <= horizon,
  );
  const openIssues = await listIssues({ openOnly: true });

  // Chart data: tasks by status, planned vs actual per live project, open issues by severity.
  const statusCounts = { not_started: 0, in_progress: 0, blocked: 0, done: 0 };
  for (const t of all) statusCounts[t.status] += 1;
  const byProject = live.map((p) => {
    const own = all.filter((t) => t.projectId === p.id);
    const total = own.reduce((sum, t) => sum + t.weight, 0) || 1;
    const due = own.filter((t) => t.dueDate && t.dueDate <= now).reduce((sum, t) => sum + t.weight, 0);
    return { code: p.code, name: p.name, actual: p.progress, planned: Math.round((due / total) * 100) };
  });
  const severityCounts = { critical: 0, high: 0, medium: 0, low: 0 };
  for (const i of openIssues) severityCounts[i.severity] += 1;

  return {
    charts: { statusCounts, byProject, severityCounts },
    projects: projectRows,
    activeCount: projectRows.filter((p) => p.status === "active").length,
    avgProgress: live.length
      ? Math.round(live.reduce((s, p) => s + p.progress, 0) / live.length)
      : 0,
    late,
    milestones,
    openIssues,
    pendingReviews: await pendingReviewCount(),
  };
}
