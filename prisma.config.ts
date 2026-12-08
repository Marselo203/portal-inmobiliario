import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  // No se usa env() porque lanza un error si falta la variable, y
  // `prisma generate` se ejecuta en `npm install`, antes de crear el .env.
  datasource: { url: process.env.DATABASE_URL ?? "" },
});
