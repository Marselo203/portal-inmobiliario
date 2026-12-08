import { NextResponse } from "next/server";
import { route } from "@/lib/http";
import { requireApiUser } from "@/modules/auth/current-user";
import { createProperty, listPanelProperties } from "@/modules/properties/panel-service";
import { readPropertyForm } from "@/modules/properties/read-form";

export const GET = route(async () => {
  const user = await requireApiUser();
  return NextResponse.json({ items: await listPanelProperties(user) });
});

export const POST = route(async (request) => {
  const user = await requireApiUser("AGENT");
  const { input, file } = await readPropertyForm(request);
  return NextResponse.json(await createProperty(user, input, file), { status: 201 });
});
