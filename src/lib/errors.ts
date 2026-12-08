export type FieldErrors = Record<string, string>;

/** Error esperado, con un mensaje que se puede mostrar al usuario. */
export class AppError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly fieldErrors?: FieldErrors,
  ) {
    super(message);
    this.name = "AppError";
  }
}

export const unauthorized = () => new AppError(401, "Debes iniciar sesión.");
export const forbidden = () => new AppError(403, "No tienes permiso para realizar esta acción.");
export const notFound = () => new AppError(404, "La propiedad no existe.");
export const conflict = (message: string) => new AppError(409, message);
export const invalidData = (fieldErrors: FieldErrors) =>
  new AppError(422, "Revisa los campos marcados.", fieldErrors);
