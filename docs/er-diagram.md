# Diagrama entidad-relación

```mermaid
erDiagram
    users ||--o{ properties : "registra (agente)"
    users ||--o{ reviews : "realiza (supervisor)"
    categories ||--o{ properties : clasifica
    exchange_rates ||--o{ properties : "convierte el precio"
    properties ||--o{ reviews : recibe

    users {
        uuid id PK
        varchar name
        varchar email UK
        text password_hash
        role role "AGENT, SUPERVISOR"
        timestamptz created_at
    }
    categories {
        uuid id PK
        varchar name UK
    }
    exchange_rates {
        uuid id PK
        decimal rate "único junto con effective_date"
        date effective_date
        timestamptz fetched_at
    }
    properties {
        uuid id PK
        varchar title
        text description
        varchar city
        varchar zone
        varchar image_url "opcional"
        decimal price_usd
        decimal price_bob
        property_status status "DRAFT, IN_REVIEW, RETURNED, APPROVED"
        timestamptz published_at "solo si está aprobada"
        timestamptz created_at
        timestamptz updated_at
        uuid agent_id FK
        uuid category_id FK
        uuid exchange_rate_id FK
    }
    reviews {
        uuid id PK
        review_decision decision "APPROVED, RETURNED"
        text observations "obligatorio al devolver"
        timestamptz created_at
        uuid property_id FK
        uuid supervisor_id FK
    }
```

## Restricciones en la base de datos

- `published_at` tiene valor si y solo si `status` es `APPROVED`.
- Los precios y la tasa son mayores que 0.
- Una revisión `RETURNED` siempre tiene observaciones.
- Al eliminar una propiedad se elimina su historial. No se puede eliminar un usuario, una categoría o una tasa en uso.
