import "server-only";
import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  SESSION_SECRET: z.string().min(32, "debe tener al menos 32 caracteres"),
  UPLOAD_DIR: z.string().min(1).default("./uploads"),
  EXCHANGE_RATE_API_URL: z.url().default("https://apibcb.cucu.bo/api/v1/tc/oficial"),
});

type Env = z.infer<typeof envSchema>;

let cachedEnv: Env | undefined;

/** Se valida en el primer uso, no al importar, para que `next build` no requiera secretos. */
export function getEnv(): Env {
  if (!cachedEnv) {
    const result = envSchema.safeParse(process.env);
    if (!result.success) {
      throw new Error(`Variables de entorno inválidas:\n${z.prettifyError(result.error)}`);
    }
    cachedEnv = result.data;
  }
  return cachedEnv;
}
