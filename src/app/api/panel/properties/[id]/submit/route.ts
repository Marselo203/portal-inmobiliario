import { NextResponse } from "next/server";
import { route } from "@/lib/http";
import { requireApiUser } from "@/modules/auth/current-user";
import { submitProperty } from "@/modules/properties/panel-service";

export const POST = route<RouteContext<"/api/panel/properties/[id]/submit">>(async (_request, { params }) => {
  const user = await requireApiUser("AGENT");
  const { id } = await params;
  return NextResponse.json(await submitProperty(user, id));
});
