# Instalación

## Requisitos

- Node.js 22.12 o superior
- Docker con Docker Compose, o un PostgreSQL propio

## Ejecución local

1. Instala las dependencias. Este paso también genera el cliente de Prisma.

   ```bash
   npm install
   ```

2. Crea el archivo de variables de entorno.

   ```bash
   cp .env.example .env
   ```

   Completa `SESSION_SECRET` con el resultado de `openssl rand -base64 32`. Las demás variables ya funcionan en local.

3. Inicia PostgreSQL. Si usas uno propio, omite este paso y ajusta `DATABASE_URL`.

   ```bash
   docker compose up -d --wait
   ```

4. Crea las tablas y carga los datos de prueba.

   ```bash
   npm run db:deploy
   npm run db:seed
   ```

5. Inicia la aplicación en <http://localhost:3000>.

   ```bash
   npm run dev
   ```

Para probar la versión de producción: `npm run build` y `npm start`.

Las credenciales de prueba están en el [README](README.md#usuarios-de-prueba).

## Variables de entorno

| Variable | Obligatoria | Uso |
|---|---|---|
| `DATABASE_URL` | Sí | Conexión a PostgreSQL |
| `SESSION_SECRET` | Sí | Firma de la sesión, mínimo 32 caracteres |
| `UPLOAD_DIR` | No | Carpeta de imágenes subidas. Por defecto, `./uploads` |
| `EXCHANGE_RATE_API_URL` | No | API de tipo de cambio. Por defecto, la de cucu |

## Comandos

| Comando | Uso |
|---|---|
| `npm test` | Pruebas automáticas, sin base de datos ni internet |
| `npm run lint` | Reglas de ESLint |
| `npm run typecheck` | Tipos de TypeScript |
| `npm run db:migrate` | Crea una migración al cambiar el esquema |

## Despliegue en Railway

1. Crea una cuenta en Railway con GitHub. Sin verificar, Railway limita la salida a internet y no se podría consultar el tipo de cambio.
2. Crea un proyecto desde el repositorio de GitHub y agrega una base de datos PostgreSQL. Si **Database → PostgreSQL** falla, usa **Template → PostgreSQL**, la plantilla oficial.
3. Agrega un volumen al servicio web, montado en `/data`. Sin él, las imágenes subidas se pierden en cada despliegue.
4. Define las variables del servicio web:

   | Variable | Valor |
   |---|---|
   | `DATABASE_URL` | `${{Postgres.DATABASE_URL}}`, con el nombre que tenga el servicio de la base |
   | `SESSION_SECRET` | Una clave nueva, distinta de la local |
   | `UPLOAD_DIR` | `/data/uploads` |

5. En **Settings → Deploy → Pre-deploy Command**, escribe:

   ```bash
   npm run db:deploy && npm run db:seed
   ```

   El seeder se puede repetir: solo carga propiedades si no existe ninguna.

6. En **Settings → Networking**, genera el dominio público.

## Problemas frecuentes

- **`permission denied` al usar Docker:** ejecuta el comando con `sudo`.
- **El puerto 5432 está ocupado:** cambia el primer `5432` de `docker-compose.yml` y el puerto de `DATABASE_URL`.
- **`Variables de entorno inválidas`:** falta `SESSION_SECRET` en `.env` o es demasiado corta.
