import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import type { Role } from "@/generated/prisma/enums";
import { forbidden, unauthorized } from "@/lib/errors";
import { prisma } from "@/lib/prisma";
import { readSessionUserId } from "./session";

export type CurrentUser = { id: string; name: string; email: string; role: Role };

/** Relee el usuario en la BD: un cambio de rol o una baja se aplica de inmediato. */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const userId = await readSessionUserId();
  if (!userId) return null;
  return prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, name: true, email: true, role: true },
  });
});

/** Para Route Handlers: responde 401 o 403. */
export async function requireApiUser(role?: Role): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) throw unauthorized();
  if (role && user.role !== role) throw forbidden();
  return user;
}

/** Para páginas: redirige en lugar de responder un error. */
export async function requirePageUser(role?: Role): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (role && user.role !== role) redirect("/panel");
  return user;
}
