import { beforeEach, describe, expect, it, vi } from "vitest";
import { convertUsdToBob } from "@/modules/exchange-rate/conversion";
import { getCurrentExchangeRate } from "@/modules/exchange-rate/service";

const db = vi.hoisted(() => ({ findFirst: vi.fn(), upsert: vi.fn() }));
vi.mock("@/lib/prisma", () => ({ prisma: { exchangeRate: db } }));
vi.mock("@/lib/env", () => ({ getEnv: () => ({ EXCHANGE_RATE_API_URL: "https://api.test/tc" }) }));

const NOW = new Date("2026-12-08T15:00:00Z");
const apiBody = { tc_oficial: { valor: 12.09, moneda: "USD/BOB", fecha: "2026-12-08" } };
const storedRate = (fetchedAt: string) => ({ id: "stored", fetchedAt: new Date(fetchedAt) });
const fetchMock = vi.fn();

beforeEach(() => {
  vi.resetAllMocks();
  vi.useFakeTimers({ now: NOW });
  vi.stubGlobal("fetch", fetchMock);
  vi.spyOn(console, "error").mockImplementation(() => {});
  db.upsert.mockResolvedValue({ id: "new" });
});

describe("conversión a bolivianos", () => {
  it.each([
    ["100000", "12.09", "1209000.00"],
    ["72900.50", "12.09", "881367.05"],
    ["0.50", "12.09", "6.05"],
  ])("USD %s a %s son Bs %s", (usd, rate, bob) => {
    expect(convertUsdToBob(usd, rate).toFixed(2)).toBe(bob);
  });
});

describe("obtención del tipo de cambio", () => {
  it("consulta la API y guarda la tasa cuando la última es antigua", async () => {
    db.findFirst.mockResolvedValue(storedRate("2026-12-08T12:00:00Z"));
    fetchMock.mockResolvedValue(Response.json(apiBody));

    await expect(getCurrentExchangeRate()).resolves.toEqual({ id: "new" });
    expect(db.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        create: { rate: 12.09, effectiveDate: new Date("2026-12-08"), fetchedAt: NOW },
      }),
    );
  });

  it("reutiliza una tasa consultada hace menos de una hora", async () => {
    db.findFirst.mockResolvedValue(storedRate("2026-12-08T14:30:00Z"));
    await expect(getCurrentExchangeRate()).resolves.toMatchObject({ id: "stored" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("vuelve a consultar al cambiar el día en Bolivia", async () => {
    vi.setSystemTime("2026-12-08T04:10:00Z");
    db.findFirst.mockResolvedValue(storedRate("2026-12-08T03:50:00Z"));
    fetchMock.mockResolvedValue(Response.json(apiBody));
    await getCurrentExchangeRate();
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it.each([
    ["responde con error", () => fetchMock.mockResolvedValue(new Response(null, { status: 500 }))],
    ["no responde", () => fetchMock.mockRejectedValue(new Error("timeout"))],
    ["cambia el formato", () => fetchMock.mockResolvedValue(Response.json({ valor: "12,09" }))],
  ])("usa la última tasa guardada si la API %s", async (_case, arrange) => {
    db.findFirst.mockResolvedValue(storedRate("2026-12-01T12:00:00Z"));
    arrange();
    await expect(getCurrentExchangeRate()).resolves.toMatchObject({ id: "stored" });
  });

  it("responde 503 si la API falla y no hay tasas guardadas", async () => {
    db.findFirst.mockResolvedValue(null);
    fetchMock.mockRejectedValue(new Error("timeout"));
    await expect(getCurrentExchangeRate()).rejects.toMatchObject({ status: 503 });
  });
});
