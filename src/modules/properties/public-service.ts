import "server-only";
import { z } from "zod";
import type { Prisma } from "@/generated/prisma/client";
import { notFound } from "@/lib/errors";
import { prisma } from "@/lib/prisma";
import { publicSelect, toPublicProperty } from "./dto";
import type { publicSearchSchema } from "./schema";

const PAGE_SIZE = 9;

export async function searchPublishedProperties({ q, page }: z.output<typeof publicSearchSchema>) {
  // Prisma no escapa los comodines de LIKE: sin esto, buscar "%" devuelve todo.
  const contains = { contains: q.replace(/[\\%_]/g, "\\$&"), mode: "insensitive" } as const;
  const where: Prisma.PropertyWhereInput = {
    status: "APPROVED",
    ...(q && { OR: [{ title: contains }, { city: contains }, { zone: contains }] }),
  };

  const [rows, total] = await Promise.all([
    prisma.property.findMany({
      where,
      select: publicSelect,
      orderBy: [{ publishedAt: "desc" }, { id: "asc" }],
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.property.count({ where }),
  ]);

  return {
    items: rows.map(toPublicProperty),
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
  };
}

export async function getPublishedProperty(id: string) {
  if (!z.uuid().safeParse(id).success) throw notFound();
  const row = await prisma.property.findFirst({ where: { id, status: "APPROVED" }, select: publicSelect });
  if (!row) throw notFound();
  return toPublicProperty(row);
}
