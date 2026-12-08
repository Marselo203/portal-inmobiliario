import { NextResponse } from "next/server";
import { route } from "@/lib/http";
import { requireApiUser } from "@/modules/auth/current-user";
import { deleteProperty, getPanelProperty, updateProperty } from "@/modules/properties/panel-service";
import { readPropertyForm } from "@/modules/properties/read-form";

type Context = RouteContext<"/api/panel/properties/[id]">;

export const GET = route<Context>(async (_request, { params }) => {
  const user = await requireApiUser();
  const { id } = await params;
  return NextResponse.json(await getPanelProperty(user, id));
});

export const PUT = route<Context>(async (request, { params }) => {
  const user = await requireApiUser("AGENT");
  const { id } = await params;
  const { input, file } = await readPropertyForm(request);
  return NextResponse.json(await updateProperty(user, id, input, file));
});

export const DELETE = route<Context>(async (_request, { params }) => {
  const user = await requireApiUser("AGENT");
  const { id } = await params;
  await deleteProperty(user, id);
  return new NextResponse(null, { status: 204 });
});
