# Atlas · MVP

**Infraestructura que piensa.** Prototipo funcional de Atlas, plataforma de gestión inteligente de infraestructura pública y privada. Proyecto final del Grupo 3, Diplomado en Innovación Estratégica con uso de Inteligencia Artificial, Universidad de los Andes (2026).

## Qué muestra

| Módulo | Qué hace |
|---|---|
| **Mide** | Gemelo digital del edificio Santa Rosa 76 (torre 3D) y plano de activos de la comuna de Providencia, con estado, condición, vida útil, costos e identidad NFC de cada activo. |
| **Predice** | Riesgo explicable por activo (probabilidad de falla en 90 días × criticidad), recomendación de reparar, reemplazar o programar, y proyección de gasto a 5 años. |
| **Actúa** | App del técnico por NFC o QR: orden de trabajo con tareas, foto de evidencia, horas y materiales; validación del supervisor y ahorro documentado. |
| **ESG** | Emisiones de alcance 2 por activo con el factor oficial del sistema eléctrico chileno y reporte automático. |

Enlace directo a la app del técnico (lo que abre el QR): `index.html#tec-eye-2`

## Datos abiertos en vivo

| Fuente | Qué aporta |
|---|---|
| OpenStreetMap · Overpass API | Huella real de la torre Santa Rosa 76, límite comunal de Providencia, semáforos, luminarias y cámaras mapeadas (solo ubicación) |
| OpenFreeMap | Mapa base oscuro y edificios 3D |
| Open-Meteo | Temperatura, máxima del día, puesta de sol y calidad del aire en Santiago |
| USGS | Sismos recientes cerca de Santiago (alertas de inspección) |

La UOCT y el municipio no publican una API abierta de cámaras ni del estado de semáforos: ese estado se simula y queda rotulado como tal.

## Uso

Página estática (index.html, app.js, data.js y librerías en lib/). Publicada con GitHub Pages; el mapa y los datos en vivo requieren conexión a internet.

## Advertencia

Inventario, estados, costos, lecturas en vivo y órdenes de trabajo son **datos de muestra** para demostrar el flujo. El puntaje de riesgo usa reglas explicables (versión MVP) que en un piloto se calibran con el historial real del cliente.

## Fuentes

- Comisión Chilena del Cobre. (2025). *Emisiones de gases de efecto invernadero asociadas a la minería del cobre al año 2024*. Factor SEN 2024: 0,2017 tCO₂e/MWh.
- Ministerio de Energía. (s. f.). *#CambiaElFoco: la nueva iniciativa de iluminación eficiente*. Ahorro LED de 40 % a 90 %.
- Municipalidad de Providencia. (2025). *Cuenta pública 2025* (gasto de mantención citado en el pitch de Atlas).
