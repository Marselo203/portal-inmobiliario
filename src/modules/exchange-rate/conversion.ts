import { Prisma } from "../../generated/prisma/client";

type DecimalInput = ConstructorParameters<typeof Prisma.Decimal>[0];

/** Usa Decimal porque los números de coma flotante introducen errores en importes. */
export function convertUsdToBob(priceUsd: DecimalInput, rate: DecimalInput): Prisma.Decimal {
  return new Prisma.Decimal(priceUsd).mul(rate).toDecimalPlaces(2, Prisma.Decimal.ROUND_HALF_UP);
}
