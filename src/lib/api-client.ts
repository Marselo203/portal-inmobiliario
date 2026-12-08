import type { FieldErrors } from "./errors";

type ApiError = { message: string; fieldErrors?: FieldErrors };
export type ApiResult<T> = { ok: true; data: T } | { ok: false; error: ApiError };

/** Llama a la API propia desde el navegador y devuelve los errores como valores. */
export async function apiRequest<T = void>(
  url: string,
  method: "POST" | "PUT" | "DELETE",
  body?: FormData | object,
): Promise<ApiResult<T>> {
  const isForm = body instanceof FormData;
  try {
    const response = await fetch(url, {
      method,
      headers: body && !isForm ? { "Content-Type": "application/json" } : undefined,
      body: isForm ? body : body && JSON.stringify(body),
    });
    const payload = response.status === 204 ? undefined : await response.json();
    return response.ok ? { ok: true, data: payload as T } : { ok: false, error: payload.error as ApiError };
  } catch {
    return { ok: false, error: { message: "No se pudo conectar con el servidor. Revisa tu conexión." } };
  }
}
