import { NextResponse } from "next/server";
import { route } from "@/lib/http";
import { destroySession } from "@/modules/auth/session";

export const POST = route(async () => {
  await destroySession();
  return new NextResponse(null, { status: 204 });
});
