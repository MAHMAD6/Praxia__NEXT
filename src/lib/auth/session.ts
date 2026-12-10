import "server-only";

import { jwtVerify, SignJWT } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";

import { userRole, type UserRole } from "@/db/schema";
import { env } from "@/lib/config/env";

import { can, type Permission } from "./roles";

import { SESSION_COOKIE, SESSION_DAYS } from "./constants";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

const ROLES = userRole.enumValues;

const key = () => new TextEncoder().encode(env.AUTH_SECRET);

export async function createSession(user: SessionUser): Promise<void> {
  const token = await new SignJWT({ name: user.name, email: user.email, role: user.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DAYS}d`)
    .sign(key());
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
}

export async function destroySession(): Promise<void> {
  (await cookies()).delete(SESSION_COOKIE);
}

export async function verifyToken(token: string | undefined): Promise<SessionUser | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key(), { algorithms: ["HS256"] });
    if (!payload.sub) return null;
    return {
      id: payload.sub,
      name: String(payload.name ?? ""),
      email: String(payload.email ?? ""),
      // Sessions from before roles existed read as the least privileged role.
      role: (ROLES as readonly unknown[]).includes(payload.role) ? (payload.role as UserRole) : "viewer",
    };
  } catch {
    return null;
  }
}

/** The signed-in user, or a redirect to sign-in. Read once per request. */
export const requireUser = cache(async (): Promise<SessionUser> => {
  const user = await verifyToken((await cookies()).get(SESSION_COOKIE)?.value);
  if (!user) redirect("/login");
  return user;
});

export class ForbiddenError extends Error {
  constructor(permission: Permission) {
    super(`Your role cannot do this (${permission}).`);
  }
}

/** The signed-in user, who must hold `permission`; otherwise throws. */
export async function requirePermission(permission: Permission): Promise<SessionUser> {
  const user = await requireUser();
  if (!can(user.role, permission)) throw new ForbiddenError(permission);
  return user;
}
