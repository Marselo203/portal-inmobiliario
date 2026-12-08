import "server-only";
import { z } from "zod";
import { getEnv } from "@/lib/env";

const TIMEOUT_MS = 5_000;

const responseSchema = z.object({
  tc_oficial: z.object({
    valor: z.number().positive(),
    moneda: z.literal("USD/BOB"),
    fecha: z.iso.date(),
  }),
});

export type OfficialRate = { rate: number; effectiveDate: Date };

/** Consulta la API externa. Lanza un error si no responde o si cambia el formato. */
export async function fetchOfficialRate(): Promise<OfficialRate> {
  const response = await fetch(getEnv().EXCHANGE_RATE_API_URL, {
    headers: { Accept: "application/json" },
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`La API de tipo de cambio respondió ${response.status}`);

  const { tc_oficial } = responseSchema.parse(await response.json());
  return { rate: tc_oficial.valor, effectiveDate: new Date(tc_oficial.fecha) };
}
