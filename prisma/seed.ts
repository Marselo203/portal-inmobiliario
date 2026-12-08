import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { hash } from "bcryptjs";
import { PrismaClient } from "../src/generated/prisma/client";
import { PASSWORD_HASH_ROUNDS } from "../src/modules/auth/password";
import { convertUsdToBob } from "../src/modules/exchange-rate/conversion";
import { categories, DEMO_PASSWORD, photoUrl, properties, seedRate, users } from "./seed-data";

const DAY_MS = 24 * 60 * 60 * 1000;
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

async function seedUsers() {
  const passwordHash = await hash(DEMO_PASSWORD, PASSWORD_HASH_ROUNDS);
  for (const user of users) {
    await prisma.user.upsert({ where: { email: user.email }, create: { ...user, passwordHash }, update: {} });
  }
  const rows = await prisma.user.findMany({ select: { id: true, email: true, role: true } });
  return {
    idByEmail: new Map(rows.map((row) => [row.email, row.id])),
    supervisorId: rows.find((row) => row.role === "SUPERVISOR")!.id,
  };
}

async function seedCategories() {
  await prisma.category.createMany({ data: categories.map((name) => ({ name })), skipDuplicates: true });
  const rows = await prisma.category.findMany();
  return new Map(rows.map((row) => [row.name, row.id]));
}

async function seedProperties(
  { idByEmail, supervisorId }: Awaited<ReturnType<typeof seedUsers>>,
  categoryIdByName: Map<string, string>,
) {
  // El seeder se ejecuta en cada despliegue: no debe duplicar ni restaurar datos.
  if ((await prisma.property.count()) > 0) {
    console.log("Ya existen propiedades: no se agregan las de prueba.");
    return;
  }

  // Una fecha de consulta antigua obliga a pedir la tasa vigente al crear la primera propiedad.
  const exchangeRate = await prisma.exchangeRate.upsert({
    where: { effectiveDate_rate: seedRate },
    create: { ...seedRate, fetchedAt: seedRate.effectiveDate },
    update: {},
  });

  const now = Date.now();
  const operations = properties.map(({ category, agent, photo, observations, ...data }, index) => {
    const reviewedAt = new Date(now - (index + 1) * DAY_MS);
    const decision = data.status === "APPROVED" || data.status === "RETURNED" ? data.status : null;
    return prisma.property.create({
      data: {
        ...data,
        priceBob: convertUsdToBob(data.priceUsd, exchangeRate.rate),
        imageUrl: photo ? photoUrl(photo) : null,
        publishedAt: data.status === "APPROVED" ? reviewedAt : null,
        agentId: idByEmail.get(agent)!,
        categoryId: categoryIdByName.get(category)!,
        exchangeRateId: exchangeRate.id,
        reviews: decision ? { create: { decision, observations, supervisorId, createdAt: reviewedAt } } : undefined,
      },
    });
  });
  await prisma.$transaction(operations);
  console.log(`Se crearon ${operations.length} propiedades de prueba.`);
}

try {
  await seedProperties(await seedUsers(), await seedCategories());
} finally {
  await prisma.$disconnect();
}
