# Portal Inmobiliario

Aplicación para gestionar, revisar y publicar propiedades. Los agentes registran propiedades, un supervisor las aprueba o las devuelve, y el portal público muestra solo las aprobadas, con su precio en dólares y en bolivianos.

- **Aplicación:** <https://portal-inmobiliario-production.up.railway.app>
- **Instalación y despliegue:** [INSTALL.md](INSTALL.md)
- **Modelo de datos:** [diagrama ER](docs/er-diagram.md)

## Usuarios de prueba

Todos usan la contraseña `Demo2026!`.

| Rol | Correo |
|---|---|
| Agente | `agente@portal.test` |
| Agente | `agente2@portal.test` |
| Supervisor | `supervisor@portal.test` |

## Flujo de revisión

```mermaid
stateDiagram-v2
    [*] --> Borrador: el agente registra
    Borrador --> Revision: envía
    Revision --> Aprobada: el supervisor aprueba
    Revision --> Devuelta: el supervisor devuelve con observaciones
    Devuelta --> Revision: el agente corrige y reenvía
    Revision: En revisión
```

| Acción | Quién | Cuándo |
|---|---|---|
| Editar, eliminar o enviar | El agente que la registró | Borrador o devuelta |
| Aprobar o devolver | Supervisor | En revisión |
| Consultar en el portal | Cualquiera | Aprobada |

## Decisiones técnicas

| Tema | Decisión | Motivo |
|---|---|---|
| Backend | Route Handlers de Next.js | Un solo proyecto y despliegue, con una API que se puede probar por separado |
| ORM | Prisma 7.10.1, versión fija | Esquema legible y migraciones en SQL. `prisma@latest` apunta a una versión candidata de la 8 |
| TypeScript | 5.9 | `eslint-config-next` todavía no admite la 7 |
| Validación | Zod | El formulario y la API usan las mismas reglas |
| Sesión | JWT de 8 horas en cookie `HttpOnly`, `SameSite=Lax` y `Secure` en producción | JavaScript no puede leerla. El rol se consulta en la base de datos en cada solicitud |
| Estilos | Tailwind CSS y componentes propios | Pocos componentes. Los diálogos usan Radix por accesibilidad. Las fotos de muestra son de Unsplash |
| Imágenes subidas | Carpeta en disco; un volumen en Railway | Funciona igual en local y en producción, sin otro servicio |

### Estructura

- `src/app`: páginas y Route Handlers. Solo validan la entrada y llaman a un servicio.
- `src/modules`: lógica por dominio (`auth`, `properties`, `exchange-rate`, `uploads`).
- `src/modules/properties/workflow.ts`: permisos según rol y estado.
- `src/lib`: errores, validación, formato y conexión a la base de datos.

### Tipo de cambio

- Se consulta desde el servidor, con un límite de 5 segundos, y se valida la respuesta.
- Cada propiedad guarda la tasa con la que se calculó. Se recalcula solo si cambia el precio en dólares.
- La tabla `exchange_rates` guarda la tasa durante una hora, porque la API limita las solicitudes.
- Si la API falla, se usa la última tasa guardada. La ficha siempre muestra la tasa y su fecha.

### Seguridad

- Cada página y cada Route Handler privado verifica la sesión y el rol. `proxy.ts` solo redirige antes.
- Una propiedad ajena responde 404, igual que una inexistente.
- Los cambios de estado comprueban el estado anterior en la misma consulta, para que dos acciones simultáneas no se pisen.
- El formato de las imágenes se comprueba por su contenido, no por su nombre.

### Interpretación de los requisitos

- **Las propiedades aprobadas son de solo lectura.** Así no cambia contenido público sin revisión.
- **El agente a cargo es quien registra la propiedad.** No es un texto libre.
- **El supervisor revisa, pero no crea ni edita.**
- **La fecha de publicación queda vacía hasta aprobar.** La base de datos la exige en las aprobadas.

## Limitaciones y mejoras con más tiempo

- Retirar una propiedad publicada, por ejemplo al venderse.
- Limitar los intentos de inicio de sesión.
- Invalidar la sesión en el servidor al salir. Hoy se borra la cookie, pero el token vence a las 8 horas.
- Buscar sin distinguir tildes, y filtrar por categoría y precio.
- Paginar las listas del panel.
- Guardar las imágenes en un almacenamiento externo, necesario para usar más de una instancia.
- Automatizar las pruebas de la API y del navegador en integración continua.
- `npm audit` informa 3 alertas en la CLI de Prisma (`effect`). La aplicación no usa ese código al atender solicitudes, y la corrección propuesta es volver a Prisma 6.

## Uso de inteligencia artificial

- **Herramientas:** Claude Code (Claude Opus 5.5), el plugin Ponytail, un lienzo de diseño de Claude y la extensión Claude in Chrome.
- **Participación:** el postulante eligió la plataforma, el ORM, el manejo de imágenes y el estilo visual, y aprobó el plan y el diseño. El código, las pruebas y la documentación se generaron con IA a partir de esas decisiones.
- **Verificación:** pruebas automáticas, solicitudes reales a la API y recorridos en el navegador con ambos roles, ejecutados con Claude Code.
