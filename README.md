# Plataforma Web para el Análisis del Escurrimiento Superficial del Agua de Lluvia en Terrenos Agrícolas

Aplicación Web Frontend desarrollada en **Vite + React 18 + TypeScript**, diseñada bajo una arquitectura modular por características (*Feature-Based*), siguiendo estrictamente los requerimientos técnicos y científicos establecidos en los documentos de ingeniería del proyecto (RF-01 a RF-11).

---

## 🌟 Características Principales

1. **Gestión de Información Geográfica (RF-01)**:
   - Delimitación interactiva de parcelas y terrenos agrícolas sobre mapa 2D (Leaflet / OpenStreetMap / Satélite Esri).
   - Trazado de polígonos, captura y validación de coordenadas (Latitud, Longitud) y cálculo automático de áreas en hectáreas y $m^2$.
   - Importador polivalente para archivos **GeoJSON (.geojson / .json)**, **CSV** y **Excel (.xlsx)**.
   - Selección de parcela activa persistida en Zustand (RF-01.9).
   - Detección espacial de parcelas colindantes y rutas de escurrimiento colindante (`ST_Intersects`).

2. **Modelado Topográfico Tridimensional 3D (RF-02)**:
   - Visor 3D interactivo en **Three.js** a partir de mallas DEM remuestreadas (128×128 nodos).
   - Controles orbitales de rotación, inclinación, paneo y zoom tridimensional.
   - Escalas cromáticas configurables: Elevación hipsométrica, mapa de pendientes (grados/%) y detección de depresiones/vaguadas.
   - Control de exageración vertical dinámico (1.0x a 4.0x) y superposición tridimensional de rutas de flujo de drenaje.

3. **Suelos, Infiltración y Manejo de Cultivos (RF-03)**:
   - Caracterización edafológica: Texturas (arenoso, franco, limoso, arcilloso), infiltración ($mm/h$) y permeabilidad.
   - Coberturas vegetales y prácticas de conservación (siembra en curvas a nivel, terrazas de absorción, cero labranza).
   - Calibración automática del **Número de Curva (CN $\in [30, 100]$)** según tablas SCS-CN.
   - Historial auditable de modificaciones de la parcela.

4. **Monitoreo Meteorológico y Lluvias (RF-04)**:
   - Directorio de estaciones meteorológicas georreferenciadas.
   - Captura manual validada (lámina acumulada en mm, duración en horas, intensidad en mm/h).
   - Módulo de ingesta masiva desde archivos CSV o planillas Excel.
   - Filtros de consulta temporal por día, mes o año.

5. **Simulación Hidrológica y Mapas de Riesgo (RF-05, RF-06, RF-07, RF-08)**:
   - **Método SCS-CN**: Cálculo de retención potencial máxima $S$, abstracción inicial $I_a$, lámina de escorrentía directa $Q$, volumen total escurrido ($m^3$) y volumen infiltrado.
   - **Método Racional**: Estimación de caudal pico de descarga $Q_p = (C \cdot I \cdot A) / 360$ en $m^3/s$ y $L/s$.
   - Mapas 2D de rutas de flujo, puntos de concentración y zonas susceptibles a inundación o erosión hídrica.
   - Estadísticas de superficie afectada por nivel de susceptibilidad (Muy Alto, Alto, Moderado, Bajo).
   - **Distinción visual obligatoria**: Indicadores explícitos (Badges) diferenciando **Datos Medidos** vs **Estimaciones Modeladas**.

6. **Análisis Comparativo Multi-Escenario (RF-09)**:
   - Contraste simultáneo de escenarios de precipitación (Baja, Media y Alta intensidad).
   - Gráficas interactivas con **Recharts** para volúmenes de escorrentía vs infiltración y caudales pico.

7. **Generador y Exportador de Reportes Oficiales (RF-10)**:
   - Descarga de **Reporte Técnico Oficial en PDF** estructurado con **jsPDF**.
   - Descarga de **Libro de Cálculo en Excel (.xlsx)** con hojas desglosadas con **SheetJS (xlsx)**.

8. **Seguridad y Control de Acceso por Roles RBAC (RF-11)**:
   - Soporte para 5 perfiles de usuario: *Administrador*, *Técnico Agrícola*, *Analista Hidrológico*, *Productor Agrícola* y *Usuario de Consulta*.
   - Rutas y menú de navegación protegidos dinámicamente según el rol autenticado.
   - Panel de gestión de usuarios y ejecución de respaldos periódicos.

---

## 🚀 Requisitos Previos

- **Node.js**: versión 18.0 o superior (recomendado 20+).
- **npm**: versión 9.0 o superior.

---

## 🛠️ Instalación y Configuración

1. Clonar el repositorio:
   ```bash
   git clone https://github.com/253427-maker/plataforma-escurrimiento-frontend.git
   cd plataforma-escurrimiento-frontend
   ```

2. Instalar las dependencias del proyecto:
   ```bash
   npm install
   ```

3. Configurar variables de entorno:
   Copiar el archivo de plantilla `.env.example` a `.env`:
   ```bash
   cp .env.example .env
   ```

   Contenido del archivo `.env`:
   ```env
   # URL base de la API del Backend (FastAPI)
   VITE_API_URL=http://localhost:8000/api/v1
   VITE_APP_NAME="Plataforma de Escurrimiento Superficial Agrícola"
   ```

> **Nota de Integración**: El frontend incluye un cliente HTTP inteligente con tolerancia a desconexión (*Fallback Mock Router*). Si el backend FastAPI no está corriendo localmente, la aplicación continuará funcionando de manera 100% interactiva utilizando datos sintéticos basados fielmente en el contrato `docs/CONTRATO_API.md`.

---

## 💻 Ejecución

### Modo Desarrollo (Vite Dev Server)
Para iniciar el servidor de desarrollo local con recarga rápida (HMR):
```bash
npm run dev
```
La aplicación estará disponible en: [http://localhost:3000](http://localhost:3000)

### Compilación para Producción (Build)
Para verificar tipos de TypeScript y generar el paquete estático optimizado en la carpeta `dist/`:
```bash
npm run build
```

### Previsualizar Build
```bash
npm run preview
```

---

## 📁 Arquitectura del Código Fuente

```text
src/
├── app/                  # Configuración raíz, rutas principales y layout maestro
│   ├── App.tsx
│   ├── Layout.tsx
│   └── routes.tsx
├── features/             # Módulos funcionales desacoplados por dominio
│   ├── auth/             # Login, RBAC RoleGuard y gestión de usuarios (RF-11)
│   ├── parcels/          # Mapa 2D, delimitación de parcelas e importador (RF-01)
│   ├── soils/            # Parámetros agronómicos, textura e infiltración (RF-03)
│   ├── rainfall/         # Estaciones pluviométricas y eventos de lluvia (RF-04)
│   ├── terrain3d/        # Visor 3D DEM interactivo en Three.js (RF-02)
│   ├── hydrology/        # Motores SCS-CN, Racional y mapas de riesgo (RF-05 a RF-08)
│   ├── comparison/       # Gráficas y comparativas multi-escenario (RF-09)
│   └── reports/          # Constructor y descarga de reportes PDF/Excel (RF-10)
├── shared/               # Recursos comunes reutilizables
│   ├── api/              # Cliente HTTP Axios/Fetch y mocks de respaldo
│   ├── components/       # Componentes visuales UI (Navbar, Sidebar, Badges, Modals)
│   ├── store/            # Estado global con Zustand (parcela activa, capas)
│   └── types/            # Definiciones de TypeScript estrictas sin 'any'
└── main.tsx              # Punto de entrada de la aplicación React
```

---

## 👥 Perfiles de Usuario para Pruebas (Demo RBAC)

En la pantalla de inicio de sesión (`/login`), se cuenta con accesos directos preconfigurados:
- **admin**: Control total del sistema, gestión de usuarios y respaldos.
- **tecnico**: Delimitación de parcelas 2D, características de suelo y lluvias.
- **analista**: Visor topográfico 3D, simulación SCS-CN/Racional y riesgos.
- **productor**: Consulta territorial de sus parcelas y diagnóstico de anegamiento.
- **consulta**: Modo lectura de mapas, escenarios y exportación de reportes.
