import "server-only";
import { prisma } from "@/lib/prisma";

export type CategoryOption = { id: string; name: string };

export const listCategories = (): Promise<CategoryOption[]> =>
  prisma.category.findMany({ orderBy: { name: "asc" } });
