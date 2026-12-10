import type { UserRole } from "@/db/schema";

/**
 * What each role may do, from the SRS role table (section 3), limited to the features built in
 * the prototype. Everyone who can sign in can view every project; the rest is listed here.
 */
export type Permission =
  | "project.manage" // create, edit, archive projects
  | "task.manage" // add, edit, delete tasks and milestones
  | "update.submit" // send field updates
  | "update.review" // approve or reject AI suggestions
  | "issue.manage"; // log and edit issues

const GRANTS: Record<UserRole, readonly Permission[]> = {
  admin: ["project.manage", "task.manage", "update.submit", "update.review", "issue.manage"],
  director: ["project.manage", "update.submit", "update.review", "issue.manage"],
  manager: ["project.manage", "task.manage", "update.submit", "update.review", "issue.manage"],
  engineer: ["update.submit", "issue.manage"],
  viewer: [],
};

export function can(role: UserRole, permission: Permission): boolean {
  return GRANTS[role].includes(permission);
}

export const ROLE_LABEL: Record<UserRole, string> = {
  admin: "Administrator",
  director: "Project Director",
  manager: "Project Manager",
  engineer: "Site Engineer",
  viewer: "Executive Viewer",
};

export const ROLE_SUMMARY: Record<UserRole, string> = {
  admin: "Full access to projects, tasks, updates, reviews and issues.",
  director: "Approves updates and manages projects and issues. Cannot edit task plans.",
  manager: "Runs the plan: projects, tasks, updates, reviews and issues.",
  engineer: "Sends field updates and logs issues. Read-only for plans.",
  viewer: "Read-only view of the portfolio and every project.",
};
