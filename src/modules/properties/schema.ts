import { z } from "zod";

// PostgreSQL no admite el carácter nulo en textos.
const safeString = (message?: string) =>
  z.string(message).refine((value) => !value.includes("\0"), "Contiene caracteres no permitidos.");

const text = (label: string, min: number, max: number) =>
  safeString(`${label}: campo obligatorio.`)
    .trim()
    .min(min, min === 1 ? `${label}: campo obligatorio.` : `${label}: escribe al menos ${min} caracteres.`)
    .max(max, `${label}: máximo ${max} caracteres.`);

export const IMAGE_MODES = ["keep", "none", "url", "file"] as const;
export type ImageMode = (typeof IMAGE_MODES)[number];

/** Reglas del formulario de propiedad, compartidas por el navegador y la API. */
export const propertySchema = z
  .object({
    title: text("Título", 5, 150),
    description: text("Descripción", 20, 5000),
    city: text("Ciudad", 2, 80),
    zone: text("Zona", 2, 120),
    categoryId: z.uuid("Selecciona una categoría."),
    // Se mantiene como texto para no perder precisión antes de llegar a Decimal.
    priceUsd: z
      .string("Ingresa el precio.")
      .trim()
      .regex(/^\d{1,10}(\.\d{1,2})?$/, "Ingresa un precio válido, con punto y hasta 2 decimales.")
      .refine((value) => Number(value) > 0, "El precio debe ser mayor que 0."),
    imageMode: z.enum(IMAGE_MODES).default("none"),
    imageUrl: safeString().trim().max(2048, "La URL es demasiado larga.").optional(),
  })
  .refine((data) => data.imageMode !== "url" || z.url({ protocol: /^https$/ }).safeParse(data.imageUrl).success, {
    path: ["image"],
    message: "Ingresa una URL válida que empiece con https://",
  });

export type PropertyInput = z.output<typeof propertySchema>;

export const returnSchema = z.object({ observations: text("Observaciones", 5, 2000) });

export const publicSearchSchema = z.object({
  q: safeString().trim().max(100).catch("").default(""),
  page: z.coerce.number().int().min(1).max(10_000).catch(1).default(1),
});
