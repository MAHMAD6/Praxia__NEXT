import "server-only";

import { forbidden } from "next/navigation";

import { can, type Permission } from "./roles";
import { requireUser, type SessionUser } from "./session";

/** For pages: the user, or the 403 page when their role lacks `permission`. */
export async function requirePermissionOr403(permission: Permission): Promise<SessionUser> {
  const user = await requireUser();
  if (!can(user.role, permission)) forbidden();
  return user;
}
