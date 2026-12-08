import "server-only";
import { compare, hash } from "bcryptjs";
import { AppError } from "@/lib/errors";
import { prisma } from "@/lib/prisma";
import { PASSWORD_HASH_ROUNDS } from "./password";

let decoyHash: Promise<string> | undefined;

/** Devuelve el id del usuario si las credenciales son correctas. */
export async function verifyCredentials(email: string, password: string): Promise<string> {
  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, passwordHash: true },
  });

  // Se compara siempre, para que el tiempo de respuesta no revele qué correos existen.
  decoyHash ??= hash("decoy", PASSWORD_HASH_ROUNDS);
  const matches = await compare(password, user?.passwordHash ?? (await decoyHash));

  if (!user || !matches) throw new AppError(401, "Correo o contraseña incorrectos.");
  return user.id;
}
