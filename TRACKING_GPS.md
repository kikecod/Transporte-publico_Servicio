# 📡 Sistema de Tracking GPS con Persistencia en MongoDB

## 🎯 Descripción

El simulador GPS (`test_gps.py`) ahora guarda **todos los datos de tracking** en dos lugares:

1. **Redis** - Para consultas en tiempo real (datos volátiles)
2. **MongoDB (colección `monitoreo`)** - Para historial completo y análisis (datos persistentes)

Cada actualización GPS (cada segundo aprox.) se guarda en la colección `monitoreo` con toda la información del vehículo.

---

## 🚀 Uso Rápido

### 1. Ejecutar Simulación GPS
```bash
python3 test_gps.py
```

Esto:
- ✅ Simula buses moviéndose en rutas reales
- ✅ Actualiza Redis en tiempo real
- ✅ **Guarda cada posición GPS en MongoDB (colección `monitoreo`)**
- ✅ Muestra progreso en consola

### 2. Consultar Datos Guardados
```bash
python3 check_monitoreo.py
```

Muestra:
- 📊 Total de registros GPS
- 🚌 Vehículos rastreados
- 🛣️ Rutas monitoreadas
- 📅 Rango de fechas
- 🚗 Estadísticas de velocidad (promedio, máxima, mínima)
- 📍 Últimos 5 registros
- 🗑️ Opción para limpiar datos

---

## 📊 Estructura de Datos en Monitoreo

Cada registro GPS guardado tiene esta estructura:

```json
{
  "_id": "ObjectId",
  "tipo": "gps_tracking",
  "vehiculo_id": "2323DDN",                    // Placa del vehículo
  "bus_id": "SIM_68efac9359fa5fdd9f898a5a",    // ID en sistema
  "codigoBus": "BAR-121",                      // Código del bus
  "ruta": "INCALLOJETA",                       // Nombre de la ruta
  "ruta_id": "68efac7c59fa5fdd9f898a59",       // ID de la ruta
  "descripcion": "Posición GPS: En: Plaza Camacho",
  "ubicacion": {
    "type": "Point",
    "coordinates": [-16.500492, -68.130857]    // [lat, lng]
  },
  "velocidad": 26.1,                           // km/h
  "estado": "en_ruta",                         // en_ruta | parado
  "pasajeros": 44,                             // Número actual
  "combustible": 50.11,                        // Porcentaje
  "temperatura": 91.46,                        // °F
  "paradaCercana": "En: Plaza Camacho",        // Texto descriptivo
  "severidad": "info",                         // Nivel del evento
  "fecha_hora": "2025-10-15T14:34:21.800Z",   // Timestamp UTC
  "resuelto": true                            // No requiere acción
}
```

---

## 🔍 Consultas MongoDB Útiles

### Ver últimos 10 registros GPS
```javascript
db.monitoreo.find({tipo: "gps_tracking"})
  .sort({fecha_hora: -1})
  .limit(10)
```

### Tracking de un vehículo específico
```javascript
db.monitoreo.find({
  tipo: "gps_tracking",
  vehiculo_id: "2323DDN"
}).sort({fecha_hora: 1})
```

### Registros de una ruta específica
```javascript
db.monitoreo.find({
  tipo: "gps_tracking",
  ruta: "INCALLOJETA"
}).sort({fecha_hora: -1})
```

### Velocidad promedio por vehículo
```javascript
db.monitoreo.aggregate([
  {$match: {tipo: "gps_tracking"}},
  {$group: {
    _id: "$vehiculo_id",
    velocidad_promedio: {$avg: "$velocidad"},
    registros: {$sum: 1}
  }},
  {$sort: {velocidad_promedio: -1}}
])
```

### Contar registros por ruta
```javascript
db.monitoreo.aggregate([
  {$match: {tipo: "gps_tracking"}},
  {$group: {
    _id: "$ruta",
    total: {$sum: 1}
  }},
  {$sort: {total: -1}}
])
```

### Buscar paradas (velocidad < 5 km/h)
```javascript
db.monitoreo.find({
  tipo: "gps_tracking",
  velocidad: {$lt: 5}
})
```

### Exportar ruta completa de un vehículo a GeoJSON
```javascript
db.monitoreo.aggregate([
  {$match: {
    tipo: "gps_tracking",
    vehiculo_id: "2323DDN"
  }},
  {$sort: {fecha_hora: 1}},
  {$project: {
    coordinates: "$ubicacion.coordinates",
    timestamp: "$fecha_hora",
    velocidad: 1
  }}
])
```

---

## 🎛️ Personalizar Simulación

Edita `test_gps.py` líneas finales:

```python
if __name__ == '__main__':
    num_buses = 1          # Número de buses a simular
    duration_minutes = 5   # Duración en minutos
    main(num_buses, duration_minutes)
```

---

## 🧹 Limpiar Datos

### Opción 1: Usando el script
```bash
python3 check_monitoreo.py
# Selecciona 's' cuando pregunte
```

### Opción 2: Directamente en MongoDB
```javascript
// Eliminar solo registros GPS
db.monitoreo.deleteMany({tipo: "gps_tracking"})

// Eliminar TODO de monitoreo
db.monitoreo.deleteMany({})
```

---

## 📈 Ventajas de esta Implementación

1. **Historial Completo** 📚
   - Todos los movimientos quedan registrados
   - Permite análisis retrospectivo
   - No se pierde información al reiniciar

2. **Análisis de Datos** 🔬
   - Patrones de tráfico
   - Velocidades promedio por ruta
   - Tiempos de recorrido
   - Identificar cuellos de botella

3. **Debugging** 🐛
   - Reproducir trayectorias exactas
   - Identificar problemas en rutas
   - Validar datos GPS

4. **Reportes** 📊
   - Generar estadísticas
   - Crear visualizaciones
   - Exportar datos

5. **Dos Capas de Almacenamiento** 🗄️
   - **Redis**: Rápido, tiempo real
   - **MongoDB**: Persistente, análisis profundo

---

## ⚡ Rendimiento

- Cada actualización GPS escribe en:
  - ✅ Redis (< 1ms)
  - ✅ MongoDB (< 5ms)
- Total overhead: ~5-10ms por actualización
- Impacto mínimo en la simulación
- MongoDB maneja millones de registros sin problema

---

## 🎯 Casos de Uso

1. **Monitoreo en Tiempo Real**
   - Consultar Redis para posiciones actuales
   - API devuelve datos de Redis

2. **Análisis Histórico**
   - Consultar MongoDB para trayectorias completas
   - Generar reportes de rendimiento

3. **Machine Learning**
   - Entrenar modelos con datos históricos
   - Predecir tiempos de llegada
   - Optimizar rutas

4. **Auditoría**
   - Verificar cumplimiento de rutas
   - Validar horarios
   - Investigar incidentes

---

## 🔧 Troubleshooting

### "No se guardan datos en MongoDB"
- Verifica que MongoDB esté corriendo: `brew services list`
- Verifica la conexión: `mongosh`
- Revisa permisos de escritura

### "Muchos registros, base de datos lenta"
```javascript
// Crear índices para mejorar rendimiento
db.monitoreo.createIndex({tipo: 1, fecha_hora: -1})
db.monitoreo.createIndex({vehiculo_id: 1, fecha_hora: -1})
db.monitoreo.createIndex({ruta: 1})
```

### "Quiero borrar solo datos antiguos"
```javascript
// Borrar registros mayores a 7 días
var fecha_limite = new Date()
fecha_limite.setDate(fecha_limite.getDate() - 7)

db.monitoreo.deleteMany({
  tipo: "gps_tracking",
  fecha_hora: {$lt: fecha_limite}
})
```

---

## 📝 Notas Importantes

- ⚠️ Los registros GPS se acumulan rápidamente
- 💡 Una simulación de 5 minutos genera ~300-500 registros por bus
- 🗄️ Considera implementar limpieza automática de datos antiguos
- 📊 MongoDB Compass es excelente para visualizar estos datos

---

¡Ahora tienes un sistema completo de tracking GPS con persistencia! 🎉
