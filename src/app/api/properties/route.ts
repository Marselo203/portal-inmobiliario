import { NextResponse } from "next/server";
import { parseInput, route } from "@/lib/http";
import { searchPublishedProperties } from "@/modules/properties/public-service";
import { publicSearchSchema } from "@/modules/properties/schema";

export const GET = route(async (request) => {
  const params = Object.fromEntries(new URL(request.url).searchParams);
  return NextResponse.json(await searchPublishedProperties(parseInput(publicSearchSchema, params)));
});
