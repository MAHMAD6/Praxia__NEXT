"use server";

import bcrypt from "bcryptjs";
import { and, eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { getDb } from "@/db";
import {
  contactRequests,
  issues,
  issueSeverity,
  issueStatus,
  projects,
  projectStatus,
  projectType,
  suggestions,
  tasks,
  taskStatus,
  updates,
  users,
  type TaskStatus,
} from "@/db/schema";
import { analyzeUpdate } from "@/lib/ai";
import { DEMO_USERS, demoEnabled, ensureDemoUsers } from "@/lib/auth/demo";
import type { Permission } from "@/lib/auth/roles";
import { can } from "@/lib/auth/roles";
import {
  createSession,
  destroySession,
  requirePermission,
  requireUser,
  type SessionUser,
} from "@/lib/auth/session";
import { env } from "@/lib/config/env";
import { getProject, getTasks } from "@/lib/data";
import { saveFile } from "@/lib/storage";
import { addDays, TEMPLATES } from "@/lib/templates";

export interface FormState {
  error?: string;
  fieldErrors?: Record<string, string>;
  ok?: string;
  /** Set on success so a form can reset itself. */
  at?: number;
}

const optionalText = z
  .string()
  .trim()
  .transform((v) => (v === "" ? null : v))
  .nullable()
  .optional();
const optionalDate = z
  .string()
  .trim()
  .refine((v) => v === "" || /^\d{4}-\d{2}-\d{2}$/.test(v), "Use a valid date")
  .transform((v) => (v === "" ? null : v))
  .nullable()
  .optional();

function fieldErrors(error: z.ZodError): FormState {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return { error: "Check the highlighted fields.", fieldErrors: out };
}

function formObject(formData: FormData): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of formData.entries()) if (typeof v === "string") out[k] = v;
  return out;
}

/** A form-state error when the signed-in user lacks `permission`, else null. */
async function deny(permission: Permission): Promise<FormState | null> {
  const user: SessionUser = await requireUser();
  return can(user.role, permission) ? null : { error: "Your role cannot make this change." };
}

/* ---------------------------------------------------------------- auth */

export async function login(_: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Enter your email and password." };

  const db = await getDb();
  // First start: create the one user from the environment.
  const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(users);
  if (n === 0 && env.ADMIN_PASSWORD) {
    await db.insert(users).values({
      email: env.ADMIN_EMAIL.toLowerCase(),
      name: env.ADMIN_NAME,
      passwordHash: await bcrypt.hash(env.ADMIN_PASSWORD, 12),
    });
  }
  await ensureDemoUsers();
  const [user] = await db.select().from(users).where(eq(users.email, email));
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return { error: "Email or password is not correct." };
  }
  await createSession({ id: user.id, name: user.name, email: user.email, role: user.role });
  const next = String(formData.get("next") ?? "");
  redirect(next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard");
}

/** One-click sign-in as a demo account (only while demo accounts are on). */
export async function demoLogin(formData: FormData): Promise<void> {
  if (!demoEnabled()) redirect("/login");
  await ensureDemoUsers();
  const email = String(formData.get("email") ?? "");
  if (!DEMO_USERS.some((u) => u.email === email)) redirect("/login");
  const db = await getDb();
  const [user] = await db.select().from(users).where(eq(users.email, email));
  if (!user?.isDemo) redirect("/login");
  await createSession({ id: user.id, name: user.name, email: user.email, role: user.role });
  redirect("/dashboard");
}

export async function logout(): Promise<void> {
  await destroySession();
  redirect("/login");
}

/* ------------------------------------------------------------ projects */

const projectSchema = z
  .object({
    name: z.string().trim().min(2, "Enter a project name").max(200),
    type: z.enum(projectType.enumValues, { error: "Choose a template" }),
    status: z.enum(projectStatus.enumValues).default("draft"),
    customer: optionalText,
    location: optionalText,
    capacityKw: z
      .string()
      .trim()
      .refine((v) => v === "" || (!Number.isNaN(Number(v)) && Number(v) >= 0), "Enter a number")
      .transform((v) => (v === "" ? null : v))
      .optional(),
    projectManager: optionalText,
    projectDirector: optionalText,
    startDate: optionalDate,
    targetDate: optionalDate,
    notes: optionalText,
  })
  .refine((v) => !v.startDate || !v.targetDate || v.targetDate >= v.startDate, {
    path: ["targetDate"],
    message: "Target date must be after the start date",
  });

export async function createProject(_: FormState, formData: FormData): Promise<FormState> {
  const denied = await deny("project.manage");
  if (denied) return denied;
  const parsed = projectSchema.safeParse(formObject(formData));
  if (!parsed.success) return fieldErrors(parsed.error);
  const data = parsed.data;
  const start = data.startDate ?? new Date().toISOString().slice(0, 10);
  const db = await getDb();

  const id = await db.transaction(async (tx) => {
    const [{ max }] = await tx
      .select({ max: sql<number>`coalesce(max(substring(${projects.code} from 5)::int), 0)::int` })
      .from(projects);
    const code = `PRX-${String(max + 1).padStart(4, "0")}`;
    const template = TEMPLATES[data.type];
    const lastDay = Math.max(...template.tasks.map((t) => t.offset + t.days));
    const [project] = await tx
      .insert(projects)
      .values({
        ...data,
        code,
        startDate: start,
        targetDate: data.targetDate ?? addDays(start, lastDay),
      })
      .returning({ id: projects.id });
    await tx.insert(tasks).values(
      template.tasks.map((t, i) => ({
        projectId: project.id,
        phase: t.phase,
        name: t.name,
        startDate: addDays(start, t.offset),
        dueDate: addDays(start, t.offset + t.days),
        isMilestone: !!t.milestone,
        weight: t.milestone ? 0 : (t.weight ?? 1),
        owner: data.projectManager,
        sortOrder: i,
      })),
    );
    return project.id;
  });
  revalidatePath("/", "layout");
  redirect(`/projects/${id}`);
}

export async function updateProject(
  id: string,
  _: FormState,
  formData: FormData,
): Promise<FormState> {
  const denied = await deny("project.manage");
  if (denied) return denied;
  const parsed = projectSchema.safeParse(formObject(formData));
  if (!parsed.success) return fieldErrors(parsed.error);
  const db = await getDb();
  await db.update(projects).set(parsed.data).where(eq(projects.id, id));
  revalidatePath("/", "layout");
  redirect(`/projects/${id}`);
}

export async function setArchived(id: string, archived: boolean): Promise<void> {
  await requirePermission("project.manage");
  const db = await getDb();
  await db
    .update(projects)
    .set({ archivedAt: archived ? new Date() : null })
    .where(eq(projects.id, id));
  revalidatePath("/", "layout");
}

/* --------------------------------------------------------------- tasks */

const taskSchema = z
  .object({
    name: z.string().trim().min(2, "Enter a task name").max(200),
    phase: z.string().trim().min(1, "Choose a phase"),
    owner: optionalText,
    startDate: optionalDate,
    dueDate: optionalDate,
    status: z.enum(taskStatus.enumValues),
    progress: z.coerce.number().int().min(0, "0 to 100").max(100, "0 to 100"),
    weight: z.coerce.number().int().min(0, "0 or more").max(100),
    isMilestone: z
      .string()
      .optional()
      .transform((v) => v === "on"),
  })
  .refine((v) => !v.startDate || !v.dueDate || v.dueDate >= v.startDate, {
    path: ["dueDate"],
    message: "Due date must be on or after the start date",
  })
  .transform((v) => ({
    ...v,
    // Done means 100%; 100% means done.
    progress: v.status === "done" ? 100 : v.progress,
    status: (v.progress === 100 ? "done" : v.status) as TaskStatus,
  }));

export async function saveTask(
  projectId: string,
  taskId: string | null,
  _: FormState,
  formData: FormData,
): Promise<FormState> {
  const denied = await deny("task.manage");
  if (denied) return denied;
  const parsed = taskSchema.safeParse(formObject(formData));
  if (!parsed.success) return fieldErrors(parsed.error);
  const db = await getDb();
  if (taskId) {
    await db
      .update(tasks)
      .set(parsed.data)
      .where(and(eq(tasks.id, taskId), eq(tasks.projectId, projectId)));
  } else {
    const [{ max }] = await db
      .select({ max: sql<number>`coalesce(max(${tasks.sortOrder}), 0)::int` })
      .from(tasks)
      .where(eq(tasks.projectId, projectId));
    await db.insert(tasks).values({ ...parsed.data, projectId, sortOrder: max + 1 });
  }
  await touchProject(projectId);
  redirect(`/projects/${projectId}/tasks`);
}

export async function deleteTask(projectId: string, taskId: string): Promise<void> {
  await requirePermission("task.manage");
  const db = await getDb();
  await db.delete(tasks).where(and(eq(tasks.id, taskId), eq(tasks.projectId, projectId)));
  await touchProject(projectId);
  redirect(`/projects/${projectId}/tasks`);
}

async function touchProject(projectId: string) {
  const db = await getDb();
  await db.update(projects).set({ updatedAt: new Date() }).where(eq(projects.id, projectId));
  revalidatePath("/", "layout");
}

/* ------------------------------------------------------------- updates */

const MAX_FILE = 10 * 1024 * 1024;
const FILE_TYPES: Record<string, "pdf" | "image"> = {
  "application/pdf": "pdf",
  "image/png": "image",
  "image/jpeg": "image",
  "image/webp": "image",
};

export async function submitUpdate(
  projectId: string,
  _: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireUser();
  if (!can(user.role, "update.submit")) return { error: "Your role cannot send updates." };
  const project = await getProject(projectId);
  if (!project) return { error: "Project not found." };
  if (project.archivedAt) return { error: "This project is archived. Restore it to add updates." };

  const text = String(formData.get("text") ?? "").trim();
  const reportedBy = String(formData.get("reportedBy") ?? "").trim() || null;
  const file = formData.get("file");
  const upload = file instanceof File && file.size > 0 ? file : null;

  if (!text && !upload) return { error: "Type an update or attach a PDF or image." };
  if (text.length > 20000)
    return { fieldErrors: { text: "Keep the update under 20,000 characters." } };
  if (upload) {
    if (!FILE_TYPES[upload.type])
      return { fieldErrors: { file: "Attach a PDF, PNG, JPEG or WebP file." } };
    if (upload.size > MAX_FILE) return { fieldErrors: { file: "Files must be 10 MB or smaller." } };
  }

  const db = await getDb();
  let fileKey: string | null = null;
  let data: Buffer | null = null;
  if (upload) {
    data = Buffer.from(await upload.arrayBuffer());
    fileKey = await saveFile(projectId, upload.name, data, upload.type);
  }
  // Store the original first, so it is kept even if the AI step fails.
  const [row] = await db
    .insert(updates)
    .values({
      projectId,
      source: upload ? FILE_TYPES[upload.type] : "form",
      originalText: text || null,
      reportedBy,
      fileKey,
      fileName: upload?.name ?? null,
      fileType: upload?.type ?? null,
      submittedById: user.id,
      status: "processing",
    })
    .returning({ id: updates.id });

  const projectTasks = await getTasks(projectId);
  try {
    const result = await analyzeUpdate({
      project: { name: project.name, type: project.type },
      tasks: projectTasks.map((t) => ({
        id: t.id,
        name: t.name,
        phase: t.phase,
        status: t.status,
        progress: t.progress,
        isMilestone: t.isMilestone,
      })),
      text: text || null,
      file: upload && data ? { data, mime: upload.type, name: upload.name } : null,
    });
    const byId = new Map(projectTasks.map((t) => [t.id, t]));
    await db.transaction(async (tx) => {
      await tx
        .update(updates)
        .set({
          extractedText: result.extractedText,
          aiSummary: result.summary,
          aiProvider: result.provider,
          status: result.suggestions.length > 0 ? "needs_review" : "reviewed",
        })
        .where(eq(updates.id, row.id));
      if (result.suggestions.length > 0) {
        await tx.insert(suggestions).values(
          result.suggestions.map((s) => {
            const task = byId.get(s.taskId)!;
            return {
              updateId: row.id,
              taskId: task.id,
              taskName: task.name,
              proposedStatus: s.proposedStatus,
              proposedProgress: s.proposedProgress,
              previousStatus: task.status,
              previousProgress: task.progress,
              evidence: s.evidence,
              confidence: s.confidence,
            };
          }),
        );
      }
    });
    await touchProject(projectId);
    return {
      at: Date.now(),
      ok:
        result.suggestions.length > 0
          ? `Update saved. ${result.suggestions.length} suggestion${result.suggestions.length === 1 ? "" : "s"} to review.`
          : "Update saved. No task changes were found in it.",
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "AI processing failed.";
    await db
      .update(updates)
      .set({ status: "failed", error: message })
      .where(eq(updates.id, row.id));
    await touchProject(projectId);
    return { error: `Update saved, but it could not be read: ${message}` };
  }
}

/** Approve (optionally with amended values) or reject one suggestion. */
export async function decideSuggestion(formData: FormData): Promise<void> {
  const user = await requirePermission("update.review");
  const id = String(formData.get("id") ?? "");
  const verdict = formData.get("decision") === "approved" ? "approved" : "rejected";
  const db = await getDb();
  const suggestion = await db.query.suggestions.findFirst({
    where: eq(suggestions.id, id),
    with: { update: { columns: { id: true, projectId: true } } },
  });
  if (!suggestion || suggestion.decision !== "pending") return;

  await db.transaction(async (tx) => {
    let appliedStatus: TaskStatus | null = null;
    let appliedProgress: number | null = null;
    if (verdict === "approved" && suggestion.taskId) {
      const [task] = await tx.select().from(tasks).where(eq(tasks.id, suggestion.taskId));
      if (task) {
        const statusInput = String(formData.get("status") ?? "");
        const progressInput = String(formData.get("progress") ?? "");
        appliedStatus = (taskStatus.enumValues as readonly string[]).includes(statusInput)
          ? (statusInput as TaskStatus)
          : (suggestion.proposedStatus ?? task.status);
        const n = Number(progressInput);
        appliedProgress =
          progressInput !== "" && Number.isFinite(n)
            ? Math.max(0, Math.min(100, Math.round(n)))
            : (suggestion.proposedProgress ?? task.progress);
        if (appliedStatus === "done") appliedProgress = 100;
        if (appliedProgress === 100) appliedStatus = "done";
        await tx
          .update(tasks)
          .set({ status: appliedStatus, progress: appliedProgress })
          .where(eq(tasks.id, task.id));
      }
    }
    await tx
      .update(suggestions)
      .set({
        decision: verdict,
        appliedStatus,
        appliedProgress,
        decidedAt: new Date(),
        decidedById: user.id,
      })
      .where(eq(suggestions.id, id));
    const [{ open }] = await tx
      .select({ open: sql<number>`count(*)::int` })
      .from(suggestions)
      .where(
        and(eq(suggestions.updateId, suggestion.updateId), eq(suggestions.decision, "pending")),
      );
    if (open === 0) {
      await tx
        .update(updates)
        .set({ status: "reviewed" })
        .where(eq(updates.id, suggestion.updateId));
    }
  });
  await touchProject(suggestion.update.projectId);
}

/* -------------------------------------------------------------- issues */

const issueSchema = z.object({
  title: z.string().trim().min(3, "Describe the issue in a few words").max(200),
  description: optionalText,
  severity: z.enum(issueSeverity.enumValues),
  status: z.enum(issueStatus.enumValues),
  owner: optionalText,
  dueDate: optionalDate,
  taskId: z
    .string()
    .transform((v) => (v === "" ? null : v))
    .nullable()
    .optional(),
});

export async function saveIssue(
  projectId: string,
  issueId: string | null,
  _: FormState,
  formData: FormData,
): Promise<FormState> {
  const denied = await deny("issue.manage");
  if (denied) return denied;
  const parsed = issueSchema.safeParse(formObject(formData));
  if (!parsed.success) return fieldErrors(parsed.error);
  const db = await getDb();
  if (parsed.data.taskId) {
    const [task] = await db
      .select({ id: tasks.id })
      .from(tasks)
      .where(and(eq(tasks.id, parsed.data.taskId), eq(tasks.projectId, projectId)));
    if (!task) return { fieldErrors: { taskId: "Choose a task from this project" } };
  }
  if (issueId) {
    await db
      .update(issues)
      .set(parsed.data)
      .where(and(eq(issues.id, issueId), eq(issues.projectId, projectId)));
  } else {
    await db.insert(issues).values({ ...parsed.data, projectId });
  }
  await touchProject(projectId);
  redirect(`/projects/${projectId}/issues`);
}

/* ------------------------------------------------------- public contact */

const contactSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(120),
  email: z.string().trim().email("Enter a valid email").max(200),
  company: optionalText,
  message: z.string().trim().min(10, "Tell us a little more (10 characters or more)").max(4000),
});

/** Stores a demo request from the public contact page. No sign-in needed. */
export async function submitContact(_: FormState, formData: FormData): Promise<FormState> {
  // Bots fill the hidden field; people never see it.
  if (String(formData.get("website") ?? "") !== "") return { ok: "Thanks, we will be in touch.", at: Date.now() };
  const parsed = contactSchema.safeParse(formObject(formData));
  if (!parsed.success) return fieldErrors(parsed.error);
  const db = await getDb();
  await db.insert(contactRequests).values(parsed.data);
  return { ok: "Thanks, we will be in touch within one working day.", at: Date.now() };
}
