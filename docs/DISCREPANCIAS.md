# Registro de Discrepancias Técnicas — Frontend vs Backend

Este documento registra los puntos de atención, tolerancias y especificaciones acordadas para garantizar la integración fluida entre el equipo de Frontend y el de Backend.

---

1. **Persistencia Espacial vs Cliente**:
   - *Backend*: Realiza el cálculo preciso de área con `ST_Area` en proyección métrica adecuada (UTM/SRID 32615 o SRID 4326 con `geography`) y cálculo de intersección colindante con `ST_Intersects`.
   - *Frontend*: Provee cálculo preliminar geodésico en el navegador usando Turf.js / MapLibre al momento de dibujar el polígono para retroalimentación en tiempo real al usuario, adoptando el valor oficial del backend al persistir.

2. **Diferenciación Visual Medido vs Estimado**:
   - En cumplimiento estricto con los requerimientos (RF-06 y RF-07), cada respuesta de la API incluye `metadata.type` (`"MEDIDO"` o `"ESTIMADO_MODELADO"`).
   - El frontend despliega indicadores visuales (badges verdes para datos medidos en campo como pluviometría o coordenadas GPS, y badges ámbar/azul con aviso de incertidumbre para estimaciones hidrológicas SCS-CN y caudales pico).

3. **Malla DEM 128x128**:
   - El backend entrega una matriz uniforme de 128x128 nodos en JSON ligero para mantener un tiempo de transferencia sub-segundo. El visor 3D en React Three Fiber renderiza una geometría indexada a partir de este arreglo plano de elevaciones.

4. **Modo Autónomo de Demostración (Fallback Mock API)**:
   - Para permitir que el Frontend funcione de forma 100% interactiva antes del despliegue del backend FastAPI en producción, el cliente HTTP detecta si `VITE_API_URL` responde; si el backend no está encendido, activa automáticamente un proveedor de datos mock de alta fidelidad basado en el contrato `docs/CONTRATO_API.md`.
