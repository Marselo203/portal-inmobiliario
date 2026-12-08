import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve("src"),
      // Fuera de Next, este paquete lanza un error al importarse.
      "server-only": path.resolve("tests/server-only.ts"),
    },
  },
  test: { include: ["tests/**/*.test.ts"] },
});
