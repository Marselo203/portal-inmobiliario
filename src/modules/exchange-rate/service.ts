import "server-only";
import type { ExchangeRate } from "@/generated/prisma/client";
import { AppError } from "@/lib/errors";
import { TIME_ZONE } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { fetchOfficialRate } from "./client";

const MAX_AGE_MS = 60 * 60 * 1000;

const toBolivianDay = (date: Date) => date.toLocaleDateString("en-CA", { timeZone: TIME_ZONE });

function isFresh(rate: ExchangeRate, now: Date) {
  const age = now.getTime() - rate.fetchedAt.getTime();
  return age < MAX_AGE_MS && toBolivianDay(rate.fetchedAt) === toBolivianDay(now);
}

/**
 * Devuelve el tipo de cambio oficial. La tabla funciona como caché de una hora
 * (la API limita las solicitudes) y como respaldo cuando la API no responde.
 */
export async function getCurrentExchangeRate(): Promise<ExchangeRate> {
  const now = new Date();
  const latest = await prisma.exchangeRate.findFirst({ orderBy: { fetchedAt: "desc" } });
  if (latest && isFresh(latest, now)) return latest;

  let official;
  try {
    official = await fetchOfficialRate();
  } catch (error) {
    console.error("No se pudo obtener el tipo de cambio:", error);
    if (latest) return latest;
    throw new AppError(503, "No se pudo obtener el tipo de cambio oficial. Inténtalo en unos minutos.");
  }

  return prisma.exchangeRate.upsert({
    where: { effectiveDate_rate: official },
    create: { ...official, fetchedAt: now },
    update: { fetchedAt: now },
  });
}
