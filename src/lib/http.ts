import "server-only";
import { NextResponse } from "next/server";
import type { z } from "zod";
import { AppError, forbidden, invalidData } from "./errors";
import { toFieldErrors } from "./validation";

type Handler<Context> = (request: Request, context: Context) => Promise<Response>;

const SAFE_METHODS = new Set(["GET", "HEAD"]);

/** Segunda defensa contra CSRF, además de la cookie SameSite. */
function assertSameOrigin(request: Request) {
  const fetchSite = request.headers.get("sec-fetch-site");
  if (!SAFE_METHODS.has(request.method) && fetchSite && fetchSite !== "same-origin" && fetchSite !== "none") {
    throw forbidden();
  }
}

/** Envuelve un Route Handler para que todos respondan los errores con el mismo formato. */
export function route<Context = unknown>(handler: Handler<Context>): Handler<Context> {
  return async (request, context) => {
    try {
      assertSameOrigin(request);
      return await handler(request, context);
    } catch (error) {
      if (error instanceof AppError) {
        return NextResponse.json(
          { error: { message: error.message, fieldErrors: error.fieldErrors } },
          { status: error.status },
        );
      }
      console.error("Error no controlado:", error);
      return NextResponse.json(
        { error: { message: "Ocurrió un error inesperado. Inténtalo de nuevo." } },
        { status: 500 },
      );
    }
  };
}

export function parseInput<Schema extends z.ZodType>(schema: Schema, input: unknown): z.output<Schema> {
  const result = schema.safeParse(input);
  if (!result.success) throw invalidData(toFieldErrors(result.error));
  return result.data;
}

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new AppError(400, "El cuerpo de la solicitud no es JSON válido.");
  }
}

export async function readFormData(request: Request, maxBytes: number): Promise<FormData> {
  if (Number(request.headers.get("content-length") ?? 0) > maxBytes) {
    throw new AppError(413, "La solicitud supera el tamaño permitido.");
  }
  try {
    return await request.formData();
  } catch {
    throw new AppError(400, "El formulario enviado no es válido.");
  }
}
