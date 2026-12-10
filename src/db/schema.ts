import { relations } from "drizzle-orm";
import {
  boolean,
  date,
  index,
  integer,
  numeric,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const userRole = pgEnum("user_role", ["admin", "director", "manager", "engineer", "viewer"]);
export const projectType = pgEnum("project_type", ["rooftop", "ground_mounted"]);
export const projectStatus = pgEnum("project_status", ["draft", "active", "on_hold", "completed"]);
export const taskStatus = pgEnum("task_status", ["not_started", "in_progress", "blocked", "done"]);
export const updateSource = pgEnum("update_source", ["form", "pdf", "image"]);
export const updateStatus = pgEnum("update_status", [
  "processing",
  "needs_review",
  "reviewed",
  "failed",
]);
export const decision = pgEnum("decision", ["pending", "approved", "rejected"]);
export const issueSeverity = pgEnum("issue_severity", ["low", "medium", "high", "critical"]);
export const issueStatus = pgEnum("issue_status", ["open", "in_progress", "resolved", "closed"]);

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  passwordHash: text("password_hash").notNull(),
  role: userRole("role").notNull().default("admin"),
  /** Demo accounts can be signed into from the sign-in page when DEMO_ACCOUNTS is on. */
  isDemo: boolean("is_demo").notNull().default(false),
  ...timestamps,
});

export const projects = pgTable(
  "projects",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    /** Human-readable unique ID, e.g. PRX-0007. */
    code: text("code").notNull().unique(),
    name: text("name").notNull(),
    type: projectType("type").notNull(),
    status: projectStatus("status").notNull().default("draft"),
    customer: text("customer"),
    location: text("location"),
    capacityKw: numeric("capacity_kw", { precision: 12, scale: 2 }),
    projectManager: text("project_manager"),
    projectDirector: text("project_director"),
    startDate: date("start_date"),
    targetDate: date("target_date"),
    notes: text("notes"),
    archivedAt: timestamp("archived_at", { withTimezone: true }),
    ...timestamps,
  },
  (t) => [index("projects_status_idx").on(t.status), index("projects_type_idx").on(t.type)],
);

export const tasks = pgTable(
  "tasks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    phase: text("phase").notNull(),
    name: text("name").notNull(),
    owner: text("owner"),
    startDate: date("start_date"),
    dueDate: date("due_date"),
    status: taskStatus("status").notNull().default("not_started"),
    /** Validated progress, 0 to 100. Changes only by a person (edit or approved suggestion). */
    progress: integer("progress").notNull().default(0),
    isMilestone: boolean("is_milestone").notNull().default(false),
    /** Relative weight in project progress. Milestones weigh 0 by default. */
    weight: integer("weight").notNull().default(1),
    sortOrder: integer("sort_order").notNull().default(0),
    ...timestamps,
  },
  (t) => [index("tasks_project_idx").on(t.projectId), index("tasks_due_idx").on(t.dueDate)],
);

/** A field update as received: the original is never changed after it is stored. */
export const updates = pgTable(
  "updates",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    source: updateSource("source").notNull(),
    /** Text typed in the web form (original wording). */
    originalText: text("original_text"),
    reportedBy: text("reported_by"),
    fileKey: text("file_key"),
    fileName: text("file_name"),
    fileType: text("file_type"),
    /** Text the AI read from the uploaded file. */
    extractedText: text("extracted_text"),
    aiSummary: text("ai_summary"),
    aiProvider: text("ai_provider"),
    error: text("error"),
    status: updateStatus("status").notNull().default("processing"),
    submittedById: uuid("submitted_by_id").references(() => users.id),
    ...timestamps,
  },
  (t) => [index("updates_project_idx").on(t.projectId)],
);

/** An AI proposal to change one task; applied only when a person approves it. */
export const suggestions = pgTable(
  "suggestions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    updateId: uuid("update_id")
      .notNull()
      .references(() => updates.id, { onDelete: "cascade" }),
    taskId: uuid("task_id").references(() => tasks.id, { onDelete: "set null" }),
    /** Task name as the AI matched it, kept if the task is later deleted. */
    taskName: text("task_name").notNull(),
    proposedStatus: taskStatus("proposed_status"),
    proposedProgress: integer("proposed_progress"),
    /** Task values when the suggestion was made, for the before/after record. */
    previousStatus: taskStatus("previous_status"),
    previousProgress: integer("previous_progress"),
    evidence: text("evidence"),
    confidence: integer("confidence"),
    decision: decision("decision").notNull().default("pending"),
    /** Progress actually applied (the reviewer may amend it before approving). */
    appliedProgress: integer("applied_progress"),
    appliedStatus: taskStatus("applied_status"),
    decidedAt: timestamp("decided_at", { withTimezone: true }),
    decidedById: uuid("decided_by_id").references(() => users.id),
    ...timestamps,
  },
  (t) => [
    index("suggestions_update_idx").on(t.updateId),
    index("suggestions_decision_idx").on(t.decision),
  ],
);

export const issues = pgTable(
  "issues",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    taskId: uuid("task_id").references(() => tasks.id, { onDelete: "set null" }),
    title: text("title").notNull(),
    description: text("description"),
    severity: issueSeverity("severity").notNull().default("medium"),
    status: issueStatus("status").notNull().default("open"),
    owner: text("owner"),
    dueDate: date("due_date"),
    ...timestamps,
  },
  (t) => [index("issues_project_idx").on(t.projectId)],
);

/** Demo requests sent from the public contact page. */
export const contactRequests = pgTable("contact_requests", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  company: text("company"),
  message: text("message").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const projectsRelations = relations(projects, ({ many }) => ({
  tasks: many(tasks),
  updates: many(updates),
  issues: many(issues),
}));
export const tasksRelations = relations(tasks, ({ one }) => ({
  project: one(projects, { fields: [tasks.projectId], references: [projects.id] }),
}));
export const updatesRelations = relations(updates, ({ one, many }) => ({
  project: one(projects, { fields: [updates.projectId], references: [projects.id] }),
  suggestions: many(suggestions),
}));
export const suggestionsRelations = relations(suggestions, ({ one }) => ({
  update: one(updates, { fields: [suggestions.updateId], references: [updates.id] }),
  task: one(tasks, { fields: [suggestions.taskId], references: [tasks.id] }),
}));
export const issuesRelations = relations(issues, ({ one }) => ({
  project: one(projects, { fields: [issues.projectId], references: [projects.id] }),
  task: one(tasks, { fields: [issues.taskId], references: [tasks.id] }),
}));

export type UserRole = (typeof userRole.enumValues)[number];
export type Project = typeof projects.$inferSelect;
export type Task = typeof tasks.$inferSelect;
export type Update = typeof updates.$inferSelect;
export type Suggestion = typeof suggestions.$inferSelect;
export type Issue = typeof issues.$inferSelect;
export type ProjectType = (typeof projectType.enumValues)[number];
export type ProjectStatus = (typeof projectStatus.enumValues)[number];
export type TaskStatus = (typeof taskStatus.enumValues)[number];
export type IssueSeverity = (typeof issueSeverity.enumValues)[number];
export type IssueStatus = (typeof issueStatus.enumValues)[number];
