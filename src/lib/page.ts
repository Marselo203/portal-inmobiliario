import "server-only";
import { notFound } from "next/navigation";
import { AppError } from "./errors";

/** En una página, un 404 del servicio muestra not-found; el resto llega a error.tsx. */
export async function orNotFound<T>(promise: Promise<T>): Promise<T> {
  try {
    return await promise;
  } catch (error) {
    if (error instanceof AppError && error.status === 404) notFound();
    throw error;
  }
}
