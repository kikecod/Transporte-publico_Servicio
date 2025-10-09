# Sistema de Localización y Seguimiento en Tiempo Real de Transporte Público

Backend Flask con arquitectura modular, MongoDB para persistencia, Redis para estado en tiempo real y Pub/Sub.

## 🚀 Inicio Rápido

### Requisitos Previos
- Python 3.11+
- MongoDB corriendo en `localhost:27017`
- Redis corriendo en `localhost:6379`

### Instalación

```bash
# Clonar el repositorio
cd backend

# Instalar dependencias
pip install -r requirements.txt

# Configurar variables de entorno
cp .env.example .env

# Ejecutar la aplicación
python3 run.py
```

La API estará disponible en `http://localhost:5001`

## 📁 Estructura del Proyecto

```
backend/
├── app/
│   ├── __init__.py          # App factory
│   ├── config.py            # Configuraciones
│   ├── wsgi.py              # Entrypoint para gunicorn
│   ├── extensions/          # Conexiones (MongoDB, Redis)
│   ├── common/              # Esquemas, errores, utils
│   ├── middleware/          # Rate limiting
│   ├── events/              # Pub/Sub handlers
│   └── contexts/            # Módulos de dominio
│       ├── rutas/
│       ├── vehiculos/
│       ├── pasajeros/
│       └── monitoreo/
├── docker/                  # Dockerfiles y compose
├── tests/                   # Tests unitarios
├── .env.example
├── requirements.txt
└── run.py
```

## 🔌 API Endpoints

### Health Check
```bash
GET /health
```
**Respuesta:**
```json
{
  "status": "ok"
}
```

---

### 🚏 Rutas

#### Listar todas las rutas
```bash
GET /api/rutas/
```

#### Crear una ruta
```bash
POST /api/rutas/
Content-Type: application/json

{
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

#### Obtener una ruta
```bash
GET /api/rutas/<ruta_id>
```

#### Actualizar una ruta
```bash
PUT /api/rutas/<ruta_id>
Content-Type: application/json

{
  "nombre": "Ruta 1 Modificada",
  "activa": false
}
```

#### Eliminar una ruta
```bash
DELETE /api/rutas/<ruta_id>
```

---

### 🚌 Vehículos

#### Obtener estado en tiempo real de un vehículo
```bash
GET /api/vehiculos/<vehiculo_id>/live
```

#### Obtener historial de un vehículo
```bash
GET /api/vehiculos/<vehiculo_id>/historico
```

#### Crear un vehículo
```bash
POST /api/vehiculos/
Content-Type: application/json

{
  "placa": "ABC123",
  "ruta_id": "673abcd123ef456789012345",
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

#### Actualizar ubicación de un vehículo (en tiempo real)
```bash
PUT /api/vehiculos/<vehiculo_id>
Content-Type: application/json

{
  "ubicacion": {
    "type": "Point",
    "coordinates": [-99.1340, 19.4330]
  },
  "velocidad": 50.0,
  "ocupacion": 30
}
```

#### Eliminar un vehículo
```bash
DELETE /api/vehiculos/<vehiculo_id>
```

#### Stream de actualizaciones en vivo (SSE)
```bash
GET /api/vehiculos/stream
```
Este endpoint mantiene una conexión abierta y envía actualizaciones en tiempo real usando Server-Sent Events.

**Ejemplo de uso con curl:**
```bash
curl -N http://localhost:5001/api/vehiculos/stream
```

---

### 👥 Pasajeros

#### Listar todos los pasajeros
```bash
GET /api/pasajeros/
```

#### Crear un pasajero
```bash
POST /api/pasajeros/
Content-Type: application/json

{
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

#### Obtener un pasajero
```bash
GET /api/pasajeros/<pasajero_id>
```

#### Actualizar un pasajero
```bash
PUT /api/pasajeros/<pasajero_id>
Content-Type: application/json

{
  "saldo": 150.00,
  "telefono": "+52-555-9876543"
}
```

#### Eliminar un pasajero
```bash
DELETE /api/pasajeros/<pasajero_id>
```

---

### 🎫 Viajes

#### Iniciar un nuevo viaje
```bash
POST /api/viajes/
Content-Type: application/json

{
  "vehiculo_id": "ABC123",
  "pasajero_id": "673abc123def456789012345",
  "ruta_id": "673def123abc456789012345",
  "parada_subida": "Parada Central",
  "costo": 10.50,
  "metodo_pago": "tarjeta"
}
```

#### Obtener un viaje específico
```bash
GET /api/viajes/<viaje_id>
```

#### Listar todos los viajes (con paginación)
```bash
GET /api/viajes/?limit=100&skip=0
```

#### Finalizar un viaje
```bash
PUT /api/viajes/<viaje_id>/finalizar
Content-Type: application/json

{
  "parada_bajada": "Parada Terminal"
}
```

#### Obtener historial de viajes de un pasajero
```bash
GET /api/viajes/pasajero/<pasajero_id>?limit=50
```

#### Obtener historial de viajes de un vehículo
```bash
GET /api/viajes/vehiculo/<vehiculo_id>?limit=50
```

#### Obtener viajes activos (en curso)
```bash
GET /api/viajes/activos
```

#### Obtener estadísticas de una ruta
```bash
GET /api/viajes/estadisticas/<ruta_id>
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

#### Cancelar un viaje
```bash
DELETE /api/viajes/<viaje_id>
```

---

### 📊 Monitoreo

#### Listar eventos de monitoreo (con filtros)
```bash
GET /api/monitoreo/?severidad=warning&resuelto=false&limit=100&skip=0
```

#### Crear un evento de monitoreo
```bash
POST /api/monitoreo/
Content-Type: application/json

{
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

#### Obtener un evento específico
```bash
GET /api/monitoreo/<evento_id>
```

#### Actualizar un evento
```bash
PUT /api/monitoreo/<evento_id>
Content-Type: application/json

{
  "resuelto": true,
  "descripcion": "Problema resuelto - vehículo reanudó su ruta"
}
```

#### Eliminar un evento
```bash
DELETE /api/monitoreo/<evento_id>
```

#### Obtener eventos de un vehículo específico
```bash
GET /api/monitoreo/vehiculo/<vehiculo_id>
```

#### Obtener eventos pendientes (no resueltos)
```bash
GET /api/monitoreo/pendientes
```

#### Obtener eventos críticos
```bash
GET /api/monitoreo/criticos
```

#### Marcar un evento como resuelto
```bash
PUT /api/monitoreo/<evento_id>/resolver
```

---

## 🔧 Configuración

### Variables de Entorno (.env)

```env
FLASK_ENV=development
MONGO_URI=mongodb://localhost:27017/transporte
REDIS_URL=redis://localhost:6379/0
SECRET_KEY=your-secret-key-change-in-production
JWT_SECRET_KEY=your-jwt-secret-change-in-production
RATE_LIMIT=100/minute
```

---

## 🐳 Docker

### Usando Docker Compose

```bash
cd docker
docker-compose up --build
```

Servicios incluidos:
- **API Flask**: Puerto 5000
- **MongoDB**: Puerto 27017
- **Redis**: Puerto 6379

---

## 🧪 Testing

```bash
# Ejecutar tests
pytest tests/

# Con coverage
pytest --cov=app tests/
```

---

## 📡 Pub/Sub en Tiempo Real

El sistema usa Redis Pub/Sub para comunicación en tiempo real. Los vehículos publican sus actualizaciones en el canal `vehiculos` y los clientes pueden suscribirse vía SSE.

### Publicar una actualización manualmente:

```python
from app.events.pubsub import publish

publish('vehiculos', {
    'vehiculo_id': 'ABC123',
    'ubicacion': {'type': 'Point', 'coordinates': [-99.1332, 19.4326]},
    'velocidad': 45.5,
    'timestamp': '2025-10-09T10:30:00Z'
})
```

---

## 🔒 Rate Limiting

El sistema incluye rate limiting usando Redis:
- Por defecto: 100 solicitudes por minuto por IP
- Configurable via `RATE_LIMIT` en `.env`

---

## 📚 Arquitectura

### Patrones Utilizados

1. **App Factory Pattern**: Inicialización limpia de la app
2. **Repository Pattern**: Separación de lógica de acceso a datos
3. **Service Layer**: Lógica de negocio aislada
4. **Blueprint Pattern**: Módulos independientes y escalables
5. **Lazy Loading**: Conexiones a BD solo cuando se necesitan

### Flujo de Datos

```
Cliente → API (Blueprint) → Service → Repository → MongoDB/Redis
                                               ↓
                                        Pub/Sub (Redis)
                                               ↓
                                        SSE Stream → Clientes
```

---

## 🛠️ Desarrollo

### Agregar un nuevo contexto

1. Crear estructura en `app/contexts/nuevo_contexto/`
2. Implementar `domain.py`, `repository.py`, `service.py`, `api.py`
3. Registrar blueprint en `app/__init__.py`
4. Crear schemas en `app/common/schemas.py`

---

## 📝 Notas de Producción

- ✅ Usar Gunicorn como WSGI server
- ✅ Configurar CORS apropiadamente
- ✅ Implementar autenticación JWT completa
- ✅ Agregar logs estructurados
- ✅ Monitoreo con Prometheus/Grafana
- ✅ Backup automático de MongoDB
- ✅ Clustering de Redis para alta disponibilidad

---

## 📄 Licencia

MIT License

---

## 👥 Contribuidores

- Tu nombre aquí
