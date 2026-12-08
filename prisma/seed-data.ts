import type { PropertyStatus } from "../src/generated/prisma/enums";

/** Credenciales de demostración, publicadas en el README. */
export const DEMO_PASSWORD = "Demo2026!";

export const users = [
  { name: "Lucía Fernández", email: "agente@portal.test", role: "AGENT" },
  { name: "Diego Rojas", email: "agente2@portal.test", role: "AGENT" },
  { name: "Carla Mendoza", email: "supervisor@portal.test", role: "SUPERVISOR" },
] as const;

export const categories = ["Casa", "Departamento", "Terreno", "Oficina", "Local comercial"] as const;

/** Tasa oficial del 7/12/2026. Es fija para que el seeder funcione sin internet. */
export const seedRate = { rate: "12.09", effectiveDate: new Date("2026-12-07") };

type SeedProperty = {
  title: string;
  description: string;
  city: string;
  zone: string;
  category: (typeof categories)[number];
  priceUsd: string;
  photo?: string;
  agent: (typeof users)[number]["email"];
  status: PropertyStatus;
  observations?: string;
};

export const photoUrl = (photo: string) =>
  `https://images.unsplash.com/photo-${photo}?auto=format&fit=crop&w=1200&q=75`;

export const properties: SeedProperty[] = [
  {
    title: "Casa familiar con jardín en Equipetrol",
    description:
      "Casa de dos plantas con cuatro dormitorios, jardín amplio y garaje para dos vehículos. Cocina equipada, sala con buena luz natural y área de servicio independiente.",
    city: "Santa Cruz de la Sierra", zone: "Equipetrol", category: "Casa", priceUsd: "285000",
    photo: "1564013799919-ab600027ffc6", agent: "agente@portal.test", status: "APPROVED",
  },
  {
    title: "Departamento luminoso en Sopocachi",
    description:
      "Departamento de dos dormitorios a pasos de la plaza Abaroa. Piso de madera, calefacción, balcón a la calle y acceso rápido al teleférico.",
    city: "La Paz", zone: "Sopocachi", category: "Departamento", priceUsd: "128500",
    photo: "1502672260266-1c1ef2d93688", agent: "agente@portal.test", status: "APPROVED",
  },
  {
    title: "Residencia con piscina en Urubó",
    description:
      "Residencia en condominio cerrado con piscina, churrasquera y cinco dormitorios en suite. Seguridad permanente y áreas verdes comunes.",
    city: "Santa Cruz de la Sierra", zone: "Urubó", category: "Casa", priceUsd: "540000",
    photo: "1512917774080-9991f1c4c750", agent: "agente2@portal.test", status: "APPROVED",
  },
  {
    title: "Terreno con vista abierta en Tiquipaya",
    description:
      "Terreno plano de 1.200 m² con servicios básicos a pie de lote y documentos al día. Ideal para vivienda familiar o un pequeño condominio.",
    city: "Cochabamba", zone: "Tiquipaya", category: "Terreno", priceUsd: "96000",
    photo: "1500382017468-9049fed747ef", agent: "agente2@portal.test", status: "APPROVED",
  },
  {
    title: "Oficina equipada en Calacoto",
    description:
      "Oficina de 140 m² con divisiones de vidrio, sala de reuniones y dos parqueos. Edificio con recepción, ascensor y generador eléctrico.",
    city: "La Paz", zone: "Calacoto", category: "Oficina", priceUsd: "210000",
    photo: "1497366216548-37526070297c", agent: "agente@portal.test", status: "APPROVED",
  },
  {
    title: "Departamento de un dormitorio en Cala Cala",
    description:
      "Departamento amoblado de un dormitorio, ideal para inversión o primera vivienda. Edificio con terraza común y control de ingreso.",
    city: "Cochabamba", zone: "Cala Cala", category: "Departamento", priceUsd: "72900.50",
    photo: "1522708323590-d24dbb6b0267", agent: "agente2@portal.test", status: "APPROVED",
  },
  {
    title: "Casa moderna en Achumani",
    description:
      "Casa de líneas modernas con tres dormitorios, estudio y terraza. Excelente iluminación, acabados de primera y patio de bajo mantenimiento.",
    city: "La Paz", zone: "Achumani", category: "Casa", priceUsd: "365000",
    photo: "1600585154340-be6161a56a0c", agent: "agente@portal.test", status: "APPROVED",
  },
  {
    title: "Local comercial en el centro de Sucre",
    description:
      "Local de 85 m² en planta baja sobre una calle de alto tránsito peatonal. Incluye depósito, baño y persiana metálica.",
    city: "Sucre", zone: "Centro", category: "Local comercial", priceUsd: "118000",
    agent: "agente2@portal.test", status: "APPROVED",
  },
  {
    title: "Casa de tres dormitorios en Tarija",
    description:
      "Casa en barrio residencial con tres dormitorios, patio trasero y espacio para ampliación. Cerca de colegios y supermercados.",
    city: "Tarija", zone: "San Gerónimo", category: "Casa", priceUsd: "134000",
    photo: "1570129477492-45c003edd2be", agent: "agente@portal.test", status: "APPROVED",
  },
  {
    title: "Residencia contemporánea en Las Palmas",
    description:
      "Residencia de 420 m² construidos con piscina, cuatro suites y sala de doble altura. Lista para ocupar.",
    city: "Santa Cruz de la Sierra", zone: "Las Palmas", category: "Casa", priceUsd: "615000",
    photo: "1600596542815-ffad4c1539a9", agent: "agente2@portal.test", status: "APPROVED",
  },
  {
    title: "Departamento en edificio nuevo, zona Norte",
    description:
      "Departamento a estrenar de tres dormitorios con parqueo y baulera. Edificio con gimnasio y salón de eventos.",
    city: "Santa Cruz de la Sierra", zone: "Norte, 4to anillo", category: "Departamento", priceUsd: "142000",
    photo: "1545324418-cc1a3fa10c00", agent: "agente@portal.test", status: "IN_REVIEW",
  },
  {
    title: "Casa con garaje amplio en Queru Queru",
    description:
      "Casa de dos plantas con tres dormitorios, garaje para tres vehículos y jardín delantero en una calle tranquila.",
    city: "Cochabamba", zone: "Queru Queru", category: "Casa", priceUsd: "198000",
    photo: "1568605114967-8130f3a36994", agent: "agente2@portal.test", status: "IN_REVIEW",
  },
  {
    title: "Departamento remodelado en Miraflores",
    description: "Departamento remodelado de dos dormitorios, cerca de hospitales y transporte público.",
    city: "La Paz", zone: "Miraflores", category: "Departamento", priceUsd: "99000",
    photo: "1493809842364-78817add7ffb", agent: "agente@portal.test", status: "RETURNED",
    observations: "Falta indicar la superficie en m² y si incluye parqueo. Completa la descripción y vuelve a enviarla.",
  },
  {
    title: "Terreno comercial sobre avenida",
    description: "Terreno de 600 m² sobre avenida asfaltada. Pendiente de agregar fotografías y medidas exactas.",
    city: "El Alto", zone: "Villa Adela", category: "Terreno", priceUsd: "150000",
    agent: "agente@portal.test", status: "DRAFT",
  },
];
