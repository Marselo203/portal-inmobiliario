import type { PropertyStatus, Role } from "@/generated/prisma/enums";

type Actor = { id: string; role: Role };
type PropertyState = { agentId: string; status: PropertyStatus };

/** Estados en los que el agente puede editar, eliminar o enviar a revisión. */
export const EDITABLE_STATUSES: PropertyStatus[] = ["DRAFT", "RETURNED"];

export const canManage = (actor: Actor, property: PropertyState) =>
  actor.role === "AGENT" && property.agentId === actor.id && EDITABLE_STATUSES.includes(property.status);

export const canReview = (actor: Actor, property: PropertyState) =>
  actor.role === "SUPERVISOR" && property.status === "IN_REVIEW";
