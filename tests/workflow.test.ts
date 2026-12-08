import { describe, expect, it } from "vitest";
import type { PropertyStatus } from "@/generated/prisma/enums";
import { canManage, canReview } from "@/modules/properties/workflow";

const owner = { id: "agent-1", role: "AGENT" } as const;
const otherAgent = { id: "agent-2", role: "AGENT" } as const;
const supervisor = { id: "supervisor-1", role: "SUPERVISOR" } as const;
const inStatus = (status: PropertyStatus) => ({ agentId: owner.id, status });

describe("permisos según rol y estado", () => {
  it.each([
    ["DRAFT", true, false],
    ["IN_REVIEW", false, true],
    ["RETURNED", true, false],
    ["APPROVED", false, false],
  ] as const)("%s: agente dueño gestiona=%s, supervisor revisa=%s", (status, manages, reviews) => {
    expect(canManage(owner, inStatus(status))).toBe(manages);
    expect(canReview(supervisor, inStatus(status))).toBe(reviews);
  });

  it("un agente no gestiona propiedades ajenas ni revisa las propias", () => {
    expect(canManage(otherAgent, inStatus("DRAFT"))).toBe(false);
    expect(canReview(owner, inStatus("IN_REVIEW"))).toBe(false);
  });

  it("un supervisor no gestiona propiedades", () => {
    expect(canManage(supervisor, { agentId: supervisor.id, status: "DRAFT" })).toBe(false);
  });
});
