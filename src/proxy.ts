import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/modules/auth/constants";

/**
 * Evita cargar el panel cuando no hay cookie. No es la barrera de seguridad:
 * cada página y cada Route Handler verifica la sesión y el rol por su cuenta.
 */
export function proxy(request: NextRequest) {
  if (!request.cookies.has(SESSION_COOKIE)) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ["/panel/:path*"] };
