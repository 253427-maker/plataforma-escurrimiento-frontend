# Contrato de API — Plataforma Web para el Análisis del Escurrimiento Superficial del Agua de Lluvia en Terrenos Agrícolas

Este contrato técnico define de manera exhaustiva todos los endpoints, estructuras de datos, métodos HTTP, códigos de estado, autenticación y roles esperados por el Frontend, guiado 100% por el **Plan de Distribución Técnica** y los **Requerimientos Funcionales (RF-01 a RF-11)**.

---

## 1. Autenticación y Autorización (JWT & RBAC)

Todos los endpoints (excepto `/api/v1/auth/login`) requieren cabecera HTTP:
`Authorization: Bearer <access_token>`

### Roles del Sistema (5 Perfiles)
1. **Administrador (`admin`)**: Acceso total, gestión de usuarios, auditoría, respaldos.
2. **Técnico Agrícola (`tecnico`)**: Delimitación 2D, suelos, cultivos, registro de lluvias.
3. **Analista Hidrológico (`analista`)**: Carga DEM, 3D, simulaciones SCS-CN / Racional, análisis de riesgos.
4. **Productor Agrícola (`productor`)**: Consulta 2D/3D de sus parcelas, riesgos de inundación/erosión.
5. **Usuario de Consulta (`consulta`)**: Lectura de mapas, indicadores y reportes.

---

## 2. Endpoints Backend Dev 1

### 2.1 Módulo de Autenticación (`api/v1/auth.py`)

#### `POST /api/v1/auth/login`
- **Público**
- **Body (`application/json` o `x-www-form-urlencoded`)**:
  ```json
  {
    "username": "admin",
    "password": "secure_password"
  }
  ```
- **Respuesta 200 OK**:
  ```json
  {
    "access_token": "eyJhbGciOiJIUzI1NiIs...",
    "token_type": "bearer",
    "user": {
      "id": "uuid-1",
      "username": "admin",
      "email": "admin@agriwater.gob.mx",
      "full_name": "Administrador Principal",
      "role": "admin"
    }
  }
  ```
- **Errores**: 401 Unauthorized (Credenciales inválidas).

#### `GET /api/v1/auth/me`
- **Header**: Bearer Token
- **Respuesta 200 OK**: Objeto del usuario autenticado.

#### `GET /api/v1/auth/users`
- **Roles**: `admin`
- **Respuesta 200 OK**: Lista de usuarios registrados.

#### `POST /api/v1/auth/users`
- **Roles**: `admin`
- **Body**: `{ username, email, full_name, role, password }`
- **Respuesta 201 Created**: Objeto del usuario creado.

---

### 2.2 Módulo de Parcelas y Terrenos (`api/v1/parcels.py`)

#### `GET /api/v1/parcels/`
- **Roles**: Todos los perfiles autenticados.
- **Respuesta 200 OK**:
  ```json
  [
    {
      "id": "parc-001",
      "name": "Parcela El Vergel - Lote A",
      "description": "Cultivo de maíz con pendiente moderada",
      "polygon": {
        "type": "Polygon",
        "coordinates": [
          [[-93.125, 16.755], [-93.120, 16.755], [-93.120, 16.750], [-93.125, 16.750], [-93.125, 16.755]]
        ]
      },
      "area_ha": 25.4,
      "perimeter_m": 2040.5,
      "elevation_min": 520.0,
      "elevation_max": 585.0,
      "slope_avg_pct": 8.5,
      "soil_type": "Franco-arcilloso",
      "crop_type": "Maíz de temporal",
      "owner_id": "uuid-prod-1",
      "created_at": "2026-11-20T10:00:00Z",
      "metadata": {
        "type": "MEDIDO",
        "verified": true
      }
    }
  ]
  ```

#### `POST /api/v1/parcels/`
- **Roles**: `admin`, `tecnico`
- **Body**:
  ```json
  {
    "name": "string",
    "description": "string",
    "polygon": { "type": "Polygon", "coordinates": [...] },
    "area_ha": 0.0,
    "soil_type": "string",
    "crop_type": "string"
  }
  ```
- **Respuesta 201 Created**: Objeto parcela persistido con `ST_Area` calculado en PostGIS.

#### `GET /api/v1/parcels/{id}/neighbors`
- **Roles**: Todos
- **Respuesta 200 OK**: Parcelas colindantes detectadas espacialmente (`ST_Intersects`) con potencial escurrimiento transfronterizo.

#### `POST /api/v1/parcels/{id}/soil-crops`
- **Roles**: `admin`, `tecnico`
- **Body**:
  ```json
  {
    "texture": "arenoso" | "arcilloso" | "limoso" | "franco",
    "infiltration_capacity_mm_h": 15.5,
    "permeability_class": "alta" | "moderada" | "lenta",
    "crop_type": "string",
    "vegetation_cover_pct": 75.0,
    "surface_condition": "suelo desnudo" | "vegetacion densa" | "camino",
    "agricultural_practice": "curvas a nivel" | "terrazas" | "labranza convencional",
    "curve_number_cn": 72
  }
  ```

---

### 2.3 Módulo de Lluvias (`api/v1/rainfall.py`)

#### `GET /api/v1/rainfall/stations`
- **Respuesta 200 OK**: Lista de estaciones meteorológicas con coordenadas geográficas.

#### `GET /api/v1/rainfall/events`
- **Filtros**: `station_id`, `parcel_id`, `start_date`, `end_date`.
- **Respuesta 200 OK**:
  ```json
  [
    {
      "id": "rain-01",
      "station_id": "est-01",
      "parcel_id": "parc-001",
      "precipitation_mm": 65.4,
      "intensity_mm_h": 32.7,
      "duration_hours": 2.0,
      "start_time": "2026-10-15T14:00:00Z",
      "end_time": "2026-10-15T16:00:00Z",
      "metadata": {
        "type": "MEDIDO",
        "station_name": "Estación Central Valle Verde"
      }
    }
  ]
  ```

#### `POST /api/v1/rainfall/events`
- **Body**: `{ station_id, parcel_id, precipitation_mm, intensity_mm_h, duration_hours, start_time, end_time }`

#### `POST /api/v1/rainfall/upload-csv`
- **Multipart Form**: `file` (CSV / Excel).

---

## 3. Endpoints Backend Dev 2 (Motores Hidrológicos y DEM)

### 3.1 Malla DEM 3D (`api/v1/simulations/dem/{parcel_id}`)
- **Respuesta 200 OK**:
  ```json
  {
    "parcel_id": "parc-001",
    "resolution": "128x128",
    "bounds": { "min_x": -93.125, "max_x": -93.120, "min_y": 16.750, "max_y": 16.755 },
    "elevation_grid": [[520.1, ...], ...],
    "slope_grid": [[2.5, ...], ...],
    "depression_mask": [[false, ...], ...],
    "min_elevation": 520.0,
    "max_elevation": 585.0,
    "metadata": { "type": "MEDIDO_REMUASTREADO", "source": "DEM 128x128" }
  }
  ```

### 3.2 Ejecución de Simulación (`POST /api/v1/simulations/run`)
- **Body**:
  ```json
  {
    "parcel_id": "parc-001",
    "rainfall_event_id": "rain-01",
    "custom_rain": {
      "precipitation_mm": 70.0,
      "intensity_mm_h": 35.0,
      "duration_hours": 2.0
    },
    "method": "SCS-CN" | "RACIONAL" | "AMBOS",
    "curve_number_override": 74
  }
  ```
- **Respuesta 200 OK**:
  ```json
  {
    "simulation_id": "sim-20261129-01",
    "parcel_id": "parc-001",
    "metadata": {
      "type": "ESTIMADO_MODELADO",
      "engine": "PySheds + SCS-CN + WhiteboxTools",
      "timestamp": "2026-11-29T18:00:00Z"
    },
    "scs_cn": {
      "cn": 74,
      "retention_s_mm": 89.24,
      "initial_abstraction_ia_mm": 17.85,
      "runoff_depth_q_mm": 27.65,
      "total_volume_runoff_m3": 7023.1,
      "total_volume_infiltrated_m3": 10756.9
    },
    "rational": {
      "runoff_coefficient_c": 0.38,
      "intensity_mm_h": 35.0,
      "area_ha": 25.4,
      "peak_flow_qp_m3_s": 0.938
    },
    "flow_analysis": {
      "flow_direction": [[1, ...], ...],
      "flow_accumulation": [[150, ...], ...],
      "routes_geojson": { "type": "FeatureCollection", "features": [...] }
    },
    "risk_zones": {
      "flood_susceptibility_ha": 4.2,
      "erosion_susceptibility_ha": 3.8,
      "zones_geojson": { "type": "FeatureCollection", "features": [...] },
      "levels": {
        "muy_alto": 1.2,
        "alto": 3.0,
        "moderado": 6.5,
        "bajo": 14.7
      }
    }
  }
  ```

### 3.3 Reportes (`api/v1/reports`)
- `POST /api/v1/reports/pdf`: Descarga binaria `application/pdf`.
- `POST /api/v1/reports/excel`: Descarga binaria `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`.
