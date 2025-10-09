# API ENDPOINTS - Sistema Puma Katari
## Basado en el Modelo de Datos del Documento

---

## 📋 RESUMEN DE COLECCIONES IMPLEMENTADAS

### Según Documento Original:
1. **paradas** - Repositorio central de paradas
2. **rutas** - Definición de rutas con versionado
3. **buses** - Información maestra de vehículos
4. **historial_ubicaciones** - Time Series de geolocalización
5. **reportes_flota** - Métricas agregadas

### Colecciones Adicionales del Sistema:
6. **vehiculos** - Estado en tiempo real (Redis + MongoDB)
7. **pasajeros** - Gestión de usuarios
8. **viajes** - Tracking de viajes
9. **monitoreo** - Eventos y alertas

---

## 🚏 1. PARADAS

**Colección MongoDB:** `paradas`

**Modelo:**
```json
{
  "_id": "ObjectId",
  "nombreParada": "Plaza del Estudiante",
  "codigoParada": "PE-01",
  "ubicacion": {
    "type": "Point",
    "coordinates": [-68.1353, -16.5020]
  },
  "fechaCreacion": "ISODate"
}
```

### Endpoints

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/api/paradas/` | Crea una nueva parada |
| GET | `/api/paradas/<parada_id>` | Obtiene una parada por ID |
| GET | `/api/paradas/codigo/<codigo_parada>` | Obtiene parada por código |
| GET | `/api/paradas/` | Lista todas las paradas (paginado) |
| PUT | `/api/paradas/<parada_id>` | Actualiza una parada |
| DELETE | `/api/paradas/<parada_id>` | Elimina una parada |
| GET | `/api/paradas/cercanas?longitud=X&latitud=Y&radio=500` | Busca paradas cercanas (geoespacial) |

---

## 🛣️ 2. RUTAS (CON VERSIONADO)

**Colección MongoDB:** `rutas`

**Modelo:**
```json
{
  "_id": "ObjectId",
  "nombreRuta": "Chasquipampa",
  "codigoRuta": "PK-03",
  "descripcion": "Ruta principal zona sur",
  "version": 2,
  "estado": "activa",
  "paradasOrdenadas": [
    {"idParada": "ObjectId", "orden": 1},
    {"idParada": "ObjectId", "orden": 2}
  ],
  "trayecto": {
    "type": "LineString",
    "coordinates": [[-68.1353, -16.5020], ...]
  },
  "validoDesde": "ISODate",
  "validoHasta": null
}
```

### Endpoints

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/api/rutas/` | Crea una nueva ruta |
| GET | `/api/rutas/<ruta_id>` | Obtiene una ruta por ID |
| GET | `/api/rutas/codigo/<codigo_ruta>` | Obtiene ruta por código |
| GET | `/api/rutas/codigo/<codigo_ruta>/activa` | Obtiene versión activa de ruta |
| GET | `/api/rutas/` | Lista todas las rutas (paginado) |
| GET | `/api/rutas/activas` | Lista solo rutas activas |
| PUT | `/api/rutas/<ruta_id>` | Actualiza una ruta |
| DELETE | `/api/rutas/<ruta_id>` | Elimina una ruta |
| POST | `/api/rutas/codigo/<codigo_ruta>/nueva-version` | Crea nueva versión de ruta |
| GET | `/api/rutas/codigo/<codigo_ruta>/historial` | Obtiene historial de versiones |
| PUT | `/api/rutas/<ruta_id>/marcar-desviada` | Marca ruta como desviada |

**Estados posibles:** `activa`, `inactiva`, `desviada`

---

## 🚌 3. BUSES (FLOTA)

**Colección MongoDB:** `buses`

**Modelo:**
```json
{
  "_id": "ObjectId",
  "placa": "PK-5678",
  "codigoBus": "PUMA-088",
  "modelo": "King Long XMQ6900",
  "capacidad": 60,
  "estado": "operativo",
  "idRutaAsignada": "ObjectId",
  "fechaRegistro": "ISODate"
}
```

### Endpoints

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/api/buses/` | Crea un nuevo bus |
| GET | `/api/buses/<bus_id>` | Obtiene un bus por ID |
| GET | `/api/buses/codigo/<codigo_bus>` | Obtiene bus por código |
| GET | `/api/buses/placa/<placa>` | Obtiene bus por placa |
| GET | `/api/buses/` | Lista todos los buses (paginado) |
| GET | `/api/buses/estado/<estado>` | Lista buses por estado |
| GET | `/api/buses/ruta/<id_ruta>` | Lista buses de una ruta |
| PUT | `/api/buses/<bus_id>` | Actualiza un bus |
| DELETE | `/api/buses/<bus_id>` | Elimina un bus |
| PUT | `/api/buses/<bus_id>/asignar-ruta` | Asigna bus a ruta |
| PUT | `/api/buses/<bus_id>/cambiar-estado` | Cambia estado del bus |
| GET | `/api/buses/estadisticas` | Estadísticas de la flota |

**Estados posibles:** `operativo`, `en_mantenimiento`, `fuera_de_servicio`

---

## 📍 4. HISTORIAL DE UBICACIONES (TIME SERIES)

**Colección MongoDB:** `historial_ubicaciones` (Time Series Collection)

**Modelo:**
```json
{
  "idBus": "ObjectId",
  "codigoBus": "PUMA-088",
  "fechaHora": "ISODate",
  "ubicacion": {
    "type": "Point",
    "coordinates": [-68.1221, -16.5123]
  },
  "velocidad_kmh": 45.5,
  "idRutaActual": "ObjectId"
}
```

### Endpoints (A implementar)

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/api/historial-ubicaciones/` | Registra nueva ubicación |
| GET | `/api/historial-ubicaciones/bus/<codigo_bus>` | Historial de un bus |
| GET | `/api/historial-ubicaciones/bus/<codigo_bus>/reciente` | Últimas N ubicaciones |
| GET | `/api/historial-ubicaciones/ruta/<id_ruta>` | Historial de ruta |
| GET | `/api/historial-ubicaciones/fecha-rango` | Consulta por rango de fechas |

**Nota:** Esta colección debe configurarse como Time Series en MongoDB para optimización.

---

## 📊 5. REPORTES DE FLOTA (INTELIGENCIA DE NEGOCIO)

**Colección MongoDB:** `reportes_flota`

**Modelo:**
```json
{
  "_id": "ObjectId",
  "tipoReporte": "resumen_diario_ruta",
  "fecha": "2025-10-09",
  "idRuta": "ObjectId",
  "codigoRuta": "PK-03",
  "metricas": {
    "velocidadPromedio_kmh": 25.7,
    "viajesCompletados": 120,
    "puntualidad_porcentaje": 85.5,
    "horasPico": ["08:00-09:00", "18:00-19:00"]
  }
}
```

### Endpoints (A implementar)

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/api/reportes-flota/generar` | Genera reporte (batch job) |
| GET | `/api/reportes-flota/` | Lista reportes disponibles |
| GET | `/api/reportes-flota/<reporte_id>` | Obtiene un reporte |
| GET | `/api/reportes-flota/ruta/<codigo_ruta>` | Reportes de una ruta |
| GET | `/api/reportes-flota/fecha/<fecha>` | Reportes por fecha |
| GET | `/api/reportes-flota/tipo/<tipo_reporte>` | Reportes por tipo |

---

## COLECCIONES ADICIONALES DEL SISTEMA

---

## 🚗 6. VEHÍCULOS (TIEMPO REAL)

**Almacenamiento:** Redis (tiempo real) + MongoDB (histórico)

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/vehiculos/<vehiculo_id>/live` | Estado en tiempo real (Redis) |
| GET | `/api/vehiculos/<vehiculo_id>/historico` | Datos históricos (MongoDB) |
| POST | `/api/vehiculos/` | Crea nuevo vehículo |
| PUT | `/api/vehiculos/<vehiculo_id>` | Actualiza ubicación/estado |
| DELETE | `/api/vehiculos/<vehiculo_id>` | Elimina vehículo |
| GET | `/api/vehiculos/stream` | Stream SSE actualizaciones |

---

## 👥 7. PASAJEROS

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/pasajeros/` | Lista pasajeros |
| POST | `/api/pasajeros/` | Crea pasajero |
| GET | `/api/pasajeros/<pasajero_id>` | Obtiene pasajero |
| PUT | `/api/pasajeros/<pasajero_id>` | Actualiza pasajero |
| DELETE | `/api/pasajeros/<pasajero_id>` | Elimina pasajero |

---

## 🎫 8. VIAJES

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/api/viajes/` | Inicia viaje |
| GET | `/api/viajes/<viaje_id>` | Obtiene viaje |
| GET | `/api/viajes/` | Lista viajes (paginado) |
| PUT | `/api/viajes/<viaje_id>/finalizar` | Finaliza viaje |
| DELETE | `/api/viajes/<viaje_id>` | Cancela viaje |
| GET | `/api/viajes/pasajero/<pasajero_id>` | Historial pasajero |
| GET | `/api/viajes/vehiculo/<vehiculo_id>` | Historial vehículo |
| GET | `/api/viajes/activos` | Viajes en curso |
| GET | `/api/viajes/estadisticas/<ruta_id>` | Estadísticas por ruta |

---

## 📊 9. MONITOREO

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/monitoreo/` | Lista eventos (con filtros) |
| POST | `/api/monitoreo/` | Crea evento |
| GET | `/api/monitoreo/<evento_id>` | Obtiene evento |
| PUT | `/api/monitoreo/<evento_id>` | Actualiza evento |
| DELETE | `/api/monitoreo/<evento_id>` | Elimina evento |
| GET | `/api/monitoreo/vehiculo/<vehiculo_id>` | Eventos de vehículo |
| GET | `/api/monitoreo/pendientes` | Eventos no resueltos |
| GET | `/api/monitoreo/criticos` | Eventos críticos |
| PUT | `/api/monitoreo/<evento_id>/resolver` | Marca como resuelto |

---

## 🔧 EJEMPLOS DE USO COMPLETOS

### 1. Crear Parada
```bash
curl -X POST http://localhost:5001/api/paradas/ \
  -H "Content-Type: application/json" \
  -d '{
    "nombreParada": "Plaza del Estudiante",
    "codigoParada": "PE-01",
    "ubicacion": {
      "type": "Point",
      "coordinates": [-68.1353, -16.5020]
    }
  }'
```

### 2. Crear Ruta con Paradas
```bash
curl -X POST http://localhost:5001/api/rutas/ \
  -H "Content-Type: application/json" \
  -d '{
    "nombreRuta": "Chasquipampa",
    "codigoRuta": "PK-03",
    "descripcion": "Ruta principal hacia la zona sur",
    "paradasOrdenadas": [
      {"idParada": "673abc123def456789012345", "orden": 1},
      {"idParada": "673def123abc456789012345", "orden": 2}
    ],
    "trayecto": {
      "type": "LineString",
      "coordinates": [
        [-68.1353, -16.5020],
        [-68.1153, -16.5220]
      ]
    }
  }'
```

### 3. Registrar Bus
```bash
curl -X POST http://localhost:5001/api/buses/ \
  -H "Content-Type: application/json" \
  -d '{
    "placa": "PK-5678",
    "codigoBus": "PUMA-088",
    "modelo": "King Long XMQ6900",
    "capacidad": 60,
    "idRutaAsignada": "673abc123def456789012345",
    "estado": "operativo"
  }'
```

### 4. Crear Nueva Versión de Ruta
```bash
curl -X POST http://localhost:5001/api/rutas/codigo/PK-03/nueva-version \
  -H "Content-Type: application/json" \
  -d '{
    "nombreRuta": "Chasquipampa - Desvío Temporal",
    "descripcion": "Desvío por obras en Av. Principal",
    "paradasOrdenadas": [
      {"idParada": "673abc123def456789012345", "orden": 1},
      {"idParada": "673ghi123jkl456789012345", "orden": 2},
      {"idParada": "673def123abc456789012345", "orden": 3}
    ]
  }'
```

---

## 📈 RESUMEN TOTAL

| Contexto | Colección | Total Endpoints | CRUD | Especiales |
|----------|-----------|-----------------|------|------------|
| **Paradas** | paradas | 7 | ✅ | Búsqueda geoespacial |
| **Rutas** | rutas | 11 | ✅ | Versionado, historial |
| **Buses** | buses | 12 | ✅ | Asignación, estados |
| **Historial** | historial_ubicaciones | 5 | ⚠️ | Time Series |
| **Reportes** | reportes_flota | 6 | ⚠️ | Batch jobs |
| **Vehículos** | vehiculos + Redis | 6 | ✅ | Tiempo real, SSE |
| **Pasajeros** | pasajeros | 5 | ✅ | - |
| **Viajes** | viajes | 9 | ✅ | Estadísticas |
| **Monitoreo** | monitoreo | 9 | ✅ | Filtros avanzados |

**TOTAL: 70 endpoints** (54 implementados ✅, 11 pendientes ⚠️)

---

## ✅ ESTADO DE IMPLEMENTACIÓN

### Completamente Implementados:
- ✅ Paradas (7 endpoints)
- ✅ Rutas con versionado (11 endpoints)
- ✅ Buses (12 endpoints)
- ✅ Vehículos tiempo real (6 endpoints)
- ✅ Pasajeros (5 endpoints)
- ✅ Viajes (9 endpoints)
- ✅ Monitoreo (9 endpoints)

### Pendientes de Implementar:
- ⚠️ Historial Ubicaciones (5 endpoints) - Requiere configuración Time Series
- ⚠️ Reportes Flota (6 endpoints) - Requiere jobs batch

---

## 🚀 PRÓXIMOS PASOS

1. **Configurar Time Series Collection** para `historial_ubicaciones`
2. **Implementar endpoints de Historial** con consultas optimizadas
3. **Crear sistema de jobs batch** para generación de reportes
4. **Implementar endpoints de Reportes Flota**
5. **Agregar autenticación JWT** a todos los endpoints
6. **Documentación Swagger/OpenAPI** automática

---

## 🌐 Servidor

**URL Base:** `http://localhost:5001`
**Health Check:** `GET /health`

**Estado:** ✅ Servidor corriendo con 59 endpoints activos
