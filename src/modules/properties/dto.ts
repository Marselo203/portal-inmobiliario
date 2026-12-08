import type { Prisma } from "@/generated/prisma/client";

/** Datos visibles para cualquiera. No incluye correos, observaciones ni estado. */
export const publicSelect = {
  id: true,
  title: true,
  description: true,
  city: true,
  zone: true,
  imageUrl: true,
  priceUsd: true,
  priceBob: true,
  publishedAt: true,
  category: { select: { id: true, name: true } },
  agent: { select: { name: true } },
  exchangeRate: { select: { rate: true, effectiveDate: true } },
} satisfies Prisma.PropertySelect;

export const panelSelect = {
  ...publicSelect,
  status: true,
  agentId: true,
  createdAt: true,
  updatedAt: true,
  reviews: {
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      decision: true,
      observations: true,
      createdAt: true,
      supervisor: { select: { name: true } },
    },
  },
} satisfies Prisma.PropertySelect;

type PublicRow = Prisma.PropertyGetPayload<{ select: typeof publicSelect }>;
type PanelRow = Prisma.PropertyGetPayload<{ select: typeof panelSelect }>;

/** Convierte Decimal y Date a texto, para usarlos igual en JSON y en componentes. */
export function toPublicProperty(row: PublicRow) {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    city: row.city,
    zone: row.zone,
    imageUrl: row.imageUrl,
    priceUsd: row.priceUsd.toFixed(2),
    priceBob: row.priceBob.toFixed(2),
    exchangeRate: row.exchangeRate.rate.toString(),
    exchangeRateDate: row.exchangeRate.effectiveDate.toISOString().slice(0, 10),
    publishedAt: row.publishedAt?.toISOString() ?? null,
    category: row.category,
    agentName: row.agent.name,
  };
}

export function toPanelProperty(row: PanelRow) {
  return {
    ...toPublicProperty(row),
    status: row.status,
    agentId: row.agentId,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    reviews: row.reviews.map((review) => ({
      id: review.id,
      decision: review.decision,
      observations: review.observations,
      createdAt: review.createdAt.toISOString(),
      supervisorName: review.supervisor.name,
    })),
  };
}

export type PublicProperty = ReturnType<typeof toPublicProperty>;
export type PanelProperty = ReturnType<typeof toPanelProperty>;
