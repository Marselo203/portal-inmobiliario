import "server-only";
import { z } from "zod";
import type { Prisma } from "@/generated/prisma/client";
import type { PropertyStatus, ReviewDecision } from "@/generated/prisma/enums";
import { conflict, forbidden, invalidData, notFound } from "@/lib/errors";
import { prisma } from "@/lib/prisma";
import type { CurrentUser } from "@/modules/auth/current-user";
import { convertUsdToBob } from "@/modules/exchange-rate/conversion";
import { getCurrentExchangeRate } from "@/modules/exchange-rate/service";
import { deleteImage, saveImage } from "@/modules/uploads/storage";
import { panelSelect, toPanelProperty, type PanelProperty } from "./dto";
import type { PropertyInput } from "./schema";
import { canManage, canReview, EDITABLE_STATUSES } from "./workflow";

const STALE_STATUS_MESSAGE = "El estado de la propiedad no permite esta acción. Actualiza la página.";

/** El agente ve solo las suyas; el supervisor, las enviadas a revisión o ya revisadas. */
function visibleTo(user: CurrentUser): Prisma.PropertyWhereInput {
  return user.role === "AGENT"
    ? { agentId: user.id }
    : { OR: [{ status: "IN_REVIEW" }, { reviews: { some: {} } }] };
}

export async function listPanelProperties(user: CurrentUser, status?: PropertyStatus) {
  const rows = await prisma.property.findMany({
    where: { AND: [visibleTo(user), { status }] },
    select: panelSelect,
    orderBy: { updatedAt: "desc" },
  });
  return rows.map(toPanelProperty);
}

/** Una propiedad que el usuario no puede ver responde igual que una inexistente. */
export async function getPanelProperty(user: CurrentUser, id: string) {
  if (!z.uuid().safeParse(id).success) throw notFound();
  const row = await prisma.property.findFirst({
    where: { AND: [{ id }, visibleTo(user)] },
    select: panelSelect,
  });
  if (!row) throw notFound();
  return toPanelProperty(row);
}

async function getManageableProperty(user: CurrentUser, id: string) {
  const property = await getPanelProperty(user, id);
  if (user.role !== "AGENT") throw forbidden();
  if (!canManage(user, property)) throw conflict(STALE_STATUS_MESSAGE);
  return property;
}

async function assertCategoryExists(categoryId: string) {
  const category = await prisma.category.findUnique({ where: { id: categoryId }, select: { id: true } });
  if (!category) throw invalidData({ categoryId: "Selecciona una categoría." });
}

async function resolveImage(input: PropertyInput, file: File | null, currentUrl: string | null) {
  switch (input.imageMode) {
    case "keep":
      return currentUrl;
    case "none":
      return null;
    case "url":
      return input.imageUrl ?? null;
    case "file":
      if (!file || file.size === 0) throw invalidData({ image: "Selecciona una imagen." });
      return saveImage(file);
  }
}

async function getPricing(priceUsd: string) {
  const exchangeRate = await getCurrentExchangeRate();
  return {
    priceUsd,
    priceBob: convertUsdToBob(priceUsd, exchangeRate.rate),
    exchangeRateId: exchangeRate.id,
  };
}

const toContent = ({ title, description, city, zone, categoryId }: PropertyInput) => ({
  title,
  description,
  city,
  zone,
  categoryId,
});

export async function createProperty(user: CurrentUser, input: PropertyInput, file: File | null) {
  await assertCategoryExists(input.categoryId);
  const pricing = await getPricing(input.priceUsd);
  const imageUrl = await resolveImage(input, file, null);

  try {
    const row = await prisma.property.create({
      data: { ...toContent(input), ...pricing, imageUrl, agentId: user.id },
      select: panelSelect,
    });
    return toPanelProperty(row);
  } catch (error) {
    await deleteImage(imageUrl);
    throw error;
  }
}

export async function updateProperty(user: CurrentUser, id: string, input: PropertyInput, file: File | null) {
  const current = await getManageableProperty(user, id);
  await assertCategoryExists(input.categoryId);

  // Sin cambio de precio se conserva la tasa con la que se calculó.
  const priceChanged = Number(input.priceUsd) !== Number(current.priceUsd);
  const pricing = priceChanged ? await getPricing(input.priceUsd) : {};
  const imageUrl = await resolveImage(input, file, current.imageUrl);
  const imageChanged = imageUrl !== current.imageUrl;

  try {
    await updateInStatus(prisma, id, EDITABLE_STATUSES, { ...toContent(input), ...pricing, imageUrl });
  } catch (error) {
    if (imageChanged) await deleteImage(imageUrl);
    throw error;
  }
  if (imageChanged) await deleteImage(current.imageUrl);
  return getPanelProperty(user, id);
}

export async function deleteProperty(user: CurrentUser, id: string) {
  const current = await getManageableProperty(user, id);
  const { count } = await prisma.property.deleteMany({ where: { id, status: { in: EDITABLE_STATUSES } } });
  if (count === 0) throw conflict(STALE_STATUS_MESSAGE);
  await deleteImage(current.imageUrl);
}

export async function submitProperty(user: CurrentUser, id: string) {
  await getManageableProperty(user, id);
  await updateInStatus(prisma, id, EDITABLE_STATUSES, { status: "IN_REVIEW" });
  return getPanelProperty(user, id);
}

export async function reviewProperty(
  user: CurrentUser,
  id: string,
  decision: ReviewDecision,
  observations?: string,
): Promise<PanelProperty> {
  const property = await getPanelProperty(user, id);
  if (!canReview(user, property)) throw conflict(STALE_STATUS_MESSAGE);

  await prisma.$transaction(async (tx) => {
    await updateInStatus(tx, id, ["IN_REVIEW"], {
      status: decision,
      publishedAt: decision === "APPROVED" ? new Date() : null,
    });
    await tx.review.create({ data: { propertyId: id, supervisorId: user.id, decision, observations } });
  });
  return getPanelProperty(user, id);
}

/** El estado esperado va en el WHERE: si otra solicitud lo cambió antes, no se pisa su resultado. */
async function updateInStatus(
  db: Prisma.TransactionClient,
  id: string,
  expected: PropertyStatus[],
  data: Prisma.PropertyUncheckedUpdateManyInput,
) {
  const { count } = await db.property.updateMany({ where: { id, status: { in: expected } }, data });
  if (count === 0) throw conflict(STALE_STATUS_MESSAGE);
}
