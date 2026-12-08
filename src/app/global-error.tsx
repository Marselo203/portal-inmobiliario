"use client";

import ErrorPage from "./error";
import "./globals.css";

/** Cubre los errores del layout principal, que error.tsx no captura. */
export default function GlobalError() {
  return (
    <html lang="es">
      <body>
        <ErrorPage />
      </body>
    </html>
  );
}
