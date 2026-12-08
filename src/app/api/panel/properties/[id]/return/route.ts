import { NextResponse } from "next/server";
import { parseInput, readJson, route } from "@/lib/http";
import { requireApiUser } from "@/modules/auth/current-user";
import { reviewProperty } from "@/modules/properties/panel-service";
import { returnSchema } from "@/modules/properties/schema";

export const POST = route<RouteContext<"/api/panel/properties/[id]/return">>(async (request, { params }) => {
  const user = await requireApiUser("SUPERVISOR");
  const { id } = await params;
  const { observations } = parseInput(returnSchema, await readJson(request));
  return NextResponse.json(await reviewProperty(user, id, "RETURNED", observations));
});
