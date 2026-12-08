import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email("Ingresa un correo válido.")),
  // bcrypt solo considera los primeros 72 bytes.
  password: z.string().min(1, "Ingresa tu contraseña.").max(72, "La contraseña es demasiado larga."),
});
