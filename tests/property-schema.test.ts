import { describe, expect, it } from "vitest";
import { toFieldErrors } from "@/lib/validation";
import { propertySchema, publicSearchSchema, returnSchema } from "@/modules/properties/schema";

const valid = {
  title: "Casa en Achumani",
  description: "Casa amplia con tres dormitorios y jardín.",
  city: "La Paz",
  zone: "Achumani",
  categoryId: "5f0c1c3e-8a55-4c0e-9a3c-0d7c5b0f4a11",
  priceUsd: "150000.50",
};

function errorsFor(overrides: Record<string, unknown>) {
  const result = propertySchema.safeParse({ ...valid, ...overrides });
  return result.success ? {} : toFieldErrors(result.error);
}

describe("validación de la propiedad", () => {
  it("acepta datos válidos sin imagen", () => {
    expect(propertySchema.parse(valid)).toMatchObject({ priceUsd: "150000.50", imageMode: "none" });
  });

  it.each(["0", "-5", "1e5", "10.999", "12,50", "abc", ""])("rechaza el precio %j", (priceUsd) => {
    expect(errorsFor({ priceUsd })).toHaveProperty("priceUsd");
  });

  it("no acepta campos obligatorios formados solo por espacios", () => {
    expect(Object.keys(errorsFor({ title: "      ", zone: "   " }))).toEqual(["title", "zone"]);
  });

  it.each(["http://ejemplo.com/a.jpg", "javascript:alert(1)", "/api/uploads/otra.jpg", ""])(
    "rechaza la URL de imagen %j",
    (imageUrl) => expect(errorsFor({ imageMode: "url", imageUrl })).toHaveProperty("image"),
  );

  it("acepta una URL https", () => {
    expect(errorsFor({ imageMode: "url", imageUrl: "https://ejemplo.com/a.jpg" })).toEqual({});
  });
});

it("devolver una propiedad exige observaciones", () => {
  expect(returnSchema.safeParse({ observations: "   " }).success).toBe(false);
});

it("la búsqueda pública ignora páginas inválidas", () => {
  expect(publicSearchSchema.parse({ page: "-3", q: " casa " })).toEqual({ q: "casa", page: 1 });
});

it("rechaza el carácter nulo, que PostgreSQL no admite", () => {
  expect(errorsFor({ title: "Casa \0 en venta" })).toHaveProperty("title");
  expect(publicSearchSchema.parse({ q: "\0" }).q).toBe("");
});
