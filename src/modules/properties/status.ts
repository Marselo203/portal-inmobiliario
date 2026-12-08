import type { PropertyStatus, ReviewDecision } from "@/generated/prisma/enums";

export const STATUS_LABELS: Record<PropertyStatus, string> = {
  DRAFT: "Borrador",
  IN_REVIEW: "En revisión",
  RETURNED: "Devuelta",
  APPROVED: "Aprobada",
};

export const DECISION_LABELS: Record<ReviewDecision, string> = {
  APPROVED: "Aprobada",
  RETURNED: "Devuelta con observaciones",
};
