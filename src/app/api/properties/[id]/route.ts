import { NextResponse } from "next/server";
import { route } from "@/lib/http";
import { getPublishedProperty } from "@/modules/properties/public-service";

export const GET = route<RouteContext<"/api/properties/[id]">>(async (_request, { params }) => {
  const { id } = await params;
  return NextResponse.json(await getPublishedProperty(id));
});
