import "server-only";
import { listCategories } from "@/modules/categories/service";
import { getCurrentExchangeRate } from "@/modules/exchange-rate/service";

/** Datos que necesita el formulario. Sin tasa se puede abrir igual: solo falta la estimación. */
export async function getPropertyFormOptions() {
  const [categories, currentRate] = await Promise.all([
    listCategories(),
    getCurrentExchangeRate().then(
      (exchangeRate) => exchangeRate.rate.toString(),
      () => null,
    ),
  ]);
  return { categories, currentRate };
}
