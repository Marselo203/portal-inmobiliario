import { NextResponse } from "next/server";
import { route } from "@/lib/http";
import { requireApiUser } from "@/modules/auth/current-user";
import { reviewProperty } from "@/modules/properties/panel-service";

export const POST = route<RouteContext<"/api/panel/properties/[id]/approve">>(async (_request, { params }) => {
  const user = await requireApiUser("SUPERVISOR");
  const { id } = await params;
  return NextResponse.json(await reviewProperty(user, id, "APPROVED"));
});
