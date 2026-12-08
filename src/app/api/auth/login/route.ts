import { NextResponse } from "next/server";
import { parseInput, readJson, route } from "@/lib/http";
import { loginSchema } from "@/modules/auth/schema";
import { verifyCredentials } from "@/modules/auth/service";
import { createSession } from "@/modules/auth/session";

export const POST = route(async (request) => {
  const { email, password } = parseInput(loginSchema, await readJson(request));
  await createSession(await verifyCredentials(email, password));
  return new NextResponse(null, { status: 204 });
});
