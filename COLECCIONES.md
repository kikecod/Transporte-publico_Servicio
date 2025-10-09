# Documentación Completa de Colecciones y Endpoints

## Sistema de Localización y Seguimiento de Transporte Público

---

## 📋 Resumen de Colecciones MongoDB

El sistema maneja **6 colecciones principales**:

1. **rutas** - Rutas del sistema de transporte
2. **vehiculos** - Vehículos (buses, microbuses) con ubicación en tiempo real
3. **pasajeros** - Usuarios del sistema con tarjetas de transporte
4. **viajes** - Registro de viajes realizados por pasajeros
5. **monitoreo** - Eventos, alertas e incidentes del sistema
6. **Redis (en memoria)** - Estado en tiempo real de vehículos

---

## 🚏 1. RUTAS

**Colección:** `rutas`

### Modelo de Datos
```json
{
  "_id": "ObjectId",
  "nombre": "Ruta 1",
  "codigo": "R001",
  "origen": "Terminal Norte",
  "destino": "Terminal Sur",
  "paradas": [
    {
      "nombre": "Parada Central",
      "ubicacion": {
        "type": "Point",
        "coordinates": [-99.1332, 19.4326]
      },
      "orden": 1
    }
  ],
  "horarios": ["06:00", "07:00", "08:00"],
  "frecuencia_minutos": 15,
  "activa": true
}
```

### Endpoints

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/rutas/` | Lista todas las rutas |
| POST | `/api/rutas/` | Crea una nueva ruta |
| GET | `/api/rutas/<ruta_id>` | Obtiene una ruta específica |
| PUT | `/api/rutas/<ruta_id>` | Actualiza una ruta |
| DELETE | `/api/rutas/<ruta_id>` | Elimina una ruta |

---

## 🚌 2. VEHÍCULOS

**Colecciones:** `vehiculos` (MongoDB) + Redis (tiempo real)

### Modelo de Datos
```json
{
  "_id": "ObjectId",
  "placa": "ABC123",
  "ruta_id": "ObjectId",
  "capacidad": 40,
  "tipo": "bus",
  "estado": "activo",
  "ubicacion": {
    "type": "Point",
    "coordinates": [-99.1332, 19.4326]
  },
  "velocidad": 45.5,
  "ocupacion": 25,
  "ultima_actualizacion": "2025-10-09T10:30:00Z"
}
```

### Endpoints

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/vehiculos/<vehiculo_id>/live` | Obtiene estado en tiempo real (Redis) |
| GET | `/api/vehiculos/<vehiculo_id>/historico` | Obtiene datos históricos (MongoDB) |
| POST | `/api/vehiculos/` | Crea un nuevo vehículo |
| PUT | `/api/vehiculos/<vehiculo_id>` | Actualiza ubicación/estado |
| DELETE | `/api/vehiculos/<vehiculo_id>` | Elimina un vehículo |
| GET | `/api/vehiculos/stream` | Stream SSE de actualizaciones |

**Características Especiales:**
- 🔴 Datos en tiempo real guardados en Redis
- 📦 Historial persistente en MongoDB
- 📡 Pub/Sub para notificaciones en vivo
- 🌊 Server-Sent Events para streaming

---

## 👥 3. PASAJEROS

**Colección:** `pasajeros`

### Modelo de Datos
```json
{
  "_id": "ObjectId",
  "documento": "12345678",
  "nombre": "Juan",
  "apellido": "Pérez",
  "email": "juan.perez@example.com",
  "telefono": "+52-555-1234567",
  "tarjeta_id": "TARJ001",
  "saldo": 100.00,
  "tipo_tarjeta": "regular"
}
```

**Tipos de tarjeta:** `regular`, `estudiante`, `tercera_edad`

### Endpoints

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/pasajeros/` | Lista todos los pasajeros |
| POST | `/api/pasajeros/` | Crea un nuevo pasajero |
| GET | `/api/pasajeros/<pasajero_id>` | Obtiene un pasajero |
| PUT | `/api/pasajeros/<pasajero_id>` | Actualiza datos del pasajero |
| DELETE | `/api/pasajeros/<pasajero_id>` | Elimina un pasajero |

---

## 🎫 4. VIAJES

**Colección:** `viajes`

### Modelo de Datos
```json
{
  "_id": "ObjectId",
  "vehiculo_id": "ABC123",
  "pasajero_id": "ObjectId",
  "ruta_id": "ObjectId",
  "parada_subida": "Parada Central",
  "parada_bajada": "Parada Terminal",
  "fecha_hora_inicio": "2025-10-09T10:00:00Z",
  "fecha_hora_fin": "2025-10-09T10:45:00Z",
  "costo": 10.50,
  "metodo_pago": "tarjeta"
}
```

**Métodos de pago:** `tarjeta`, `efectivo`

### Endpoints

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/api/viajes/` | Inicia un nuevo viaje |
| GET | `/api/viajes/<viaje_id>` | Obtiene un viaje específico |
| GET | `/api/viajes/` | Lista todos los viajes (paginado) |
| PUT | `/api/viajes/<viaje_id>/finalizar` | Finaliza un viaje en curso |
| DELETE | `/api/viajes/<viaje_id>` | Cancela un viaje |
| GET | `/api/viajes/pasajero/<pasajero_id>` | Historial de un pasajero |
| GET | `/api/viajes/vehiculo/<vehiculo_id>` | Historial de un vehículo |
| GET | `/api/viajes/activos` | Viajes en curso |
| GET | `/api/viajes/estadisticas/<ruta_id>` | Estadísticas por ruta |

**Características Especiales:**
- 📊 Agregaciones para estadísticas (total viajes, ingresos, promedios)
- 🚦 Separación de viajes activos vs finalizados
- 📈 Historial por pasajero y vehículo

---

## 📊 5. MONITOREO

**Colección:** `monitoreo`

### Modelo de Datos
```json
{
  "_id": "ObjectId",
  "tipo": "alerta",
  "vehiculo_id": "ABC123",
  "descripcion": "Vehículo detenido por más de 10 minutos",
  "ubicacion": {
    "type": "Point",
    "coordinates": [-99.1332, 19.4326]
  },
  "severidad": "warning",
  "fecha_hora": "2025-10-09T10:45:00Z",
  "resuelto": false
}
```

**Tipos de evento:** `alerta`, `evento`, `incidente`
**Severidades:** `info`, `warning`, `error`, `critical`

### Endpoints

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/monitoreo/` | Lista eventos (con filtros) |
| POST | `/api/monitoreo/` | Crea un evento |
| GET | `/api/monitoreo/<evento_id>` | Obtiene un evento |
| PUT | `/api/monitoreo/<evento_id>` | Actualiza un evento |
| DELETE | `/api/monitoreo/<evento_id>` | Elimina un evento |
| GET | `/api/monitoreo/vehiculo/<vehiculo_id>` | Eventos de un vehículo |
| GET | `/api/monitoreo/pendientes` | Eventos no resueltos |
| GET | `/api/monitoreo/criticos` | Eventos críticos |
| PUT | `/api/monitoreo/<evento_id>/resolver` | Marca como resuelto |

**Características Especiales:**
- 🔍 Filtros por severidad y estado
- 🚨 Vista rápida de eventos críticos y pendientes
- 📍 Soporte para ubicación GeoJSON

---

## 🔧 Ejemplos de Uso

### 1. Crear una Ruta Completa

```bash
curl -X POST http://localhost:5001/api/rutas/ \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Ruta Expresa Centro",
    "codigo": "RE-001",
    "origen": "Terminal Norte",
    "destino": "Centro Histórico",
    "paradas": [
      {
        "nombre": "Estación Metro Norte",
        "ubicacion": {
          "type": "Point",
          "coordinates": [-99.1332, 19.4826]
        },
        "orden": 1
      },
      {
        "nombre": "Plaza Mayor",
        "ubicacion": {
          "type": "Point",
          "coordinates": [-99.1332, 19.4326]
        },
        "orden": 2
      }
    ],
    "horarios": ["06:00", "07:00", "08:00", "09:00"],
    "frecuencia_minutos": 15,
    "activa": true
  }'
```

### 2. Iniciar un Viaje

```bash
curl -X POST http://localhost:5001/api/viajes/ \
  -H "Content-Type: application/json" \
  -d '{
    "vehiculo_id": "ABC123",
    "pasajero_id": "673abc123def456789012345",
    "ruta_id": "673def123abc456789012345",
    "parada_subida": "Estación Metro Norte",
    "costo": 10.50,
    "metodo_pago": "tarjeta"
  }'
```

### 3. Actualizar Ubicación de Vehículo

```bash
curl -X PUT http://localhost:5001/api/vehiculos/ABC123 \
  -H "Content-Type: application/json" \
  -d '{
    "ubicacion": {
      "type": "Point",
      "coordinates": [-99.1340, 19.4330]
    },
    "velocidad": 45.5,
    "ocupacion": 30
  }'
```

### 4. Crear Alerta de Monitoreo

```bash
curl -X POST http://localhost:5001/api/monitoreo/ \
  -H "Content-Type: application/json" \
  -d '{
    "tipo": "alerta",
    "vehiculo_id": "ABC123",
    "descripcion": "Vehículo detenido inesperadamente",
    "ubicacion": {
      "type": "Point",
      "coordinates": [-99.1332, 19.4326]
    },
    "severidad": "warning",
    "resuelto": false
  }'
```

### 5. Obtener Estadísticas de una Ruta

```bash
curl -X GET http://localhost:5001/api/viajes/estadisticas/673def123abc456789012345
```

**Respuesta:**
```json
{
  "_id": "673def123abc456789012345",
  "total_viajes": 150,
  "ingreso_total": 1575.00,
  "costo_promedio": 10.50
}
```

---

## 📡 Streaming en Tiempo Real (SSE)

Para recibir actualizaciones en vivo de vehículos:

```bash
curl -N http://localhost:5001/api/vehiculos/stream
```

**Eventos recibidos:**
```
data: {"vehiculo_id": "ABC123", "ubicacion": {...}, "velocidad": 45.5, "timestamp": "..."}

data: {"vehiculo_id": "XYZ789", "ubicacion": {...}, "velocidad": 50.0, "timestamp": "..."}
```

---

## 🗺️ Índices MongoDB Recomendados

Para optimizar las consultas, crear los siguientes índices:

```javascript
// Rutas
db.rutas.createIndex({ "codigo": 1 }, { unique: true })
db.rutas.createIndex({ "activa": 1 })
db.rutas.createIndex({ "paradas.ubicacion": "2dsphere" })

// Vehículos
db.vehiculos.createIndex({ "placa": 1 }, { unique: true })
db.vehiculos.createIndex({ "ruta_id": 1 })
db.vehiculos.createIndex({ "ubicacion": "2dsphere" })
db.vehiculos.createIndex({ "estado": 1 })

// Pasajeros
db.pasajeros.createIndex({ "documento": 1 }, { unique: true })
db.pasajeros.createIndex({ "tarjeta_id": 1 }, { unique: true })
db.pasajeros.createIndex({ "tipo_tarjeta": 1 })

// Viajes
db.viajes.createIndex({ "pasajero_id": 1, "fecha_hora_inicio": -1 })
db.viajes.createIndex({ "vehiculo_id": 1, "fecha_hora_inicio": -1 })
db.viajes.createIndex({ "ruta_id": 1 })
db.viajes.createIndex({ "fecha_hora_fin": 1 })

// Monitoreo
db.monitoreo.createIndex({ "vehiculo_id": 1, "fecha_hora": -1 })
db.monitoreo.createIndex({ "severidad": 1, "resuelto": 1 })
db.monitoreo.createIndex({ "fecha_hora": -1 })
db.monitoreo.createIndex({ "ubicacion": "2dsphere" })
```

---

## 🚀 Resumen de Operaciones por Colección

| Colección | Total Endpoints | CRUD Completo | Endpoints Especiales |
|-----------|-----------------|---------------|---------------------|
| **Rutas** | 5 | ✅ | - |
| **Vehículos** | 6 | ✅ | Live, Histórico, Stream SSE |
| **Pasajeros** | 5 | ✅ | - |
| **Viajes** | 9 | ✅ | Activos, Historial, Estadísticas |
| **Monitoreo** | 9 | ✅ | Pendientes, Críticos, Por Vehículo |

**Total: 34 endpoints funcionales**

---

## ✅ Estado de Implementación

- ✅ Todas las colecciones implementadas
- ✅ CRUD completo en todas las entidades
- ✅ Validación con Pydantic schemas
- ✅ Serialización de ObjectId
- ✅ Índices geoespaciales (GeoJSON)
- ✅ Redis para tiempo real
- ✅ Pub/Sub para eventos
- ✅ Server-Sent Events (SSE)
- ✅ Agregaciones MongoDB
- ✅ Rate limiting con Redis
- ✅ Manejo de errores

---

## 🎯 Próximos Pasos Sugeridos

1. **Autenticación JWT**: Implementar autenticación completa
2. **Websockets**: Agregar soporte para comunicación bidireccional
3. **Tests Unitarios**: Completar suite de tests
4. **Documentación Swagger**: Generar docs automáticas con Flask-RESTX
5. **Caché de consultas**: Implementar caché para queries frecuentes
6. **Logging estructurado**: Agregar logs con contexto
7. **Métricas**: Prometheus/Grafana para monitoreo
8. **Deploy**: Kubernetes o Docker Swarm para producción
