#!/usr/bin/env python3
"""
Script de inicialización de la base de datos MongoDB
Crea índices y datos de ejemplo para el sistema de transporte
"""

from pymongo import MongoClient, GEOSPHERE
from datetime import datetime
from bson import ObjectId

# Conexión a MongoDB
client = MongoClient('mongodb://localhost:27017/')
db = client.transporte

print("🚀 Iniciando configuración de base de datos 'transporte'...")

# ============================================
# CREAR ÍNDICES OPTIMIZADOS
# ============================================

print("\n📊 Creando índices para colección 'rutas'...")
db.rutas.create_index("codigo", unique=True)
db.rutas.create_index("activa")
db.rutas.create_index([("paradas.ubicacion", GEOSPHERE)])
print("✅ Índices de rutas creados")

print("\n🚌 Creando índices para colección 'vehiculos'...")
db.vehiculos.create_index("placa", unique=True)
db.vehiculos.create_index("ruta_id")
db.vehiculos.create_index([("ubicacion", GEOSPHERE)])
db.vehiculos.create_index("estado")
print("✅ Índices de vehículos creados")

print("\n👥 Creando índices para colección 'pasajeros'...")
db.pasajeros.create_index("documento", unique=True)
db.pasajeros.create_index("tarjeta_id", unique=True)
db.pasajeros.create_index("tipo_tarjeta")
print("✅ Índices de pasajeros creados")

print("\n🎫 Creando índices para colección 'viajes'...")
db.viajes.create_index([("pasajero_id", 1), ("fecha_hora_inicio", -1)])
db.viajes.create_index([("vehiculo_id", 1), ("fecha_hora_inicio", -1)])
db.viajes.create_index("ruta_id")
db.viajes.create_index("fecha_hora_fin")
print("✅ Índices de viajes creados")

print("\n📊 Creando índices para colección 'monitoreo'...")
db.monitoreo.create_index([("vehiculo_id", 1), ("fecha_hora", -1)])
db.monitoreo.create_index([("severidad", 1), ("resuelto", 1)])
db.monitoreo.create_index([("fecha_hora", -1)])
db.monitoreo.create_index([("ubicacion", GEOSPHERE)])
print("✅ Índices de monitoreo creados")

# ============================================
# INSERTAR DATOS DE EJEMPLO
# ============================================

print("\n\n🌱 Insertando datos de ejemplo...\n")

# Limpiar colecciones existentes
db.rutas.delete_many({})
db.vehiculos.delete_many({})
db.pasajeros.delete_many({})
db.viajes.delete_many({})
db.monitoreo.delete_many({})

# RUTAS DE EJEMPLO
print("🚏 Insertando rutas...")
ruta1_id = db.rutas.insert_one({
    "nombre": "Ruta Expresa Centro",
    "codigo": "RE-001",
    "origen": "Terminal Norte",
    "destino": "Centro Histórico",
    "paradas": [
        {
            "nombre": "Terminal Norte",
            "ubicacion": {
                "type": "Point",
                "coordinates": [-99.1332, 19.4826]
            },
            "orden": 1
        },
        {
            "nombre": "Estación Metro Insurgentes",
            "ubicacion": {
                "type": "Point",
                "coordinates": [-99.1620, 19.4235]
            },
            "orden": 2
        },
        {
            "nombre": "Reforma",
            "ubicacion": {
                "type": "Point",
                "coordinates": [-99.1677, 19.4269]
            },
            "orden": 3
        },
        {
            "nombre": "Centro Histórico",
            "ubicacion": {
                "type": "Point",
                "coordinates": [-99.1332, 19.4326]
            },
            "orden": 4
        }
    ],
    "horarios": ["06:00", "07:00", "08:00", "09:00", "10:00", "11:00"],
    "frecuencia_minutos": 15,
    "activa": True
}).inserted_id

ruta2_id = db.rutas.insert_one({
    "nombre": "Ruta Sur",
    "codigo": "RS-002",
    "origen": "Terminal Central",
    "destino": "Universidad",
    "paradas": [
        {
            "nombre": "Terminal Central",
            "ubicacion": {
                "type": "Point",
                "coordinates": [-99.1500, 19.4200]
            },
            "orden": 1
        },
        {
            "nombre": "Centro Comercial",
            "ubicacion": {
                "type": "Point",
                "coordinates": [-99.1550, 19.3950]
            },
            "orden": 2
        },
        {
            "nombre": "Universidad",
            "ubicacion": {
                "type": "Point",
                "coordinates": [-99.1800, 19.3500]
            },
            "orden": 3
        }
    ],
    "horarios": ["06:30", "08:00", "10:00", "12:00", "14:00"],
    "frecuencia_minutos": 20,
    "activa": True
}).inserted_id

print(f"✅ 2 rutas insertadas")

# VEHÍCULOS DE EJEMPLO
print("🚌 Insertando vehículos...")
db.vehiculos.insert_many([
    {
        "placa": "ABC-123",
        "ruta_id": str(ruta1_id),
        "capacidad": 40,
        "tipo": "bus",
        "estado": "activo",
        "ubicacion": {
            "type": "Point",
            "coordinates": [-99.1332, 19.4826]
        },
        "velocidad": 35.5,
        "ocupacion": 15,
        "ultima_actualizacion": datetime.utcnow().isoformat()
    },
    {
        "placa": "XYZ-789",
        "ruta_id": str(ruta1_id),
        "capacidad": 40,
        "tipo": "bus",
        "estado": "activo",
        "ubicacion": {
            "type": "Point",
            "coordinates": [-99.1620, 19.4235]
        },
        "velocidad": 42.0,
        "ocupacion": 25,
        "ultima_actualizacion": datetime.utcnow().isoformat()
    },
    {
        "placa": "DEF-456",
        "ruta_id": str(ruta2_id),
        "capacidad": 30,
        "tipo": "microbus",
        "estado": "activo",
        "ubicacion": {
            "type": "Point",
            "coordinates": [-99.1500, 19.4200]
        },
        "velocidad": 30.0,
        "ocupacion": 10,
        "ultima_actualizacion": datetime.utcnow().isoformat()
    }
])
print("✅ 3 vehículos insertados")

# PASAJEROS DE EJEMPLO
print("👥 Insertando pasajeros...")
pasajero1_id = db.pasajeros.insert_one({
    "documento": "12345678",
    "nombre": "Juan",
    "apellido": "Pérez",
    "email": "juan.perez@example.com",
    "telefono": "+52-555-1234567",
    "tarjeta_id": "TARJ-001",
    "saldo": 150.00,
    "tipo_tarjeta": "regular"
}).inserted_id

pasajero2_id = db.pasajeros.insert_one({
    "documento": "87654321",
    "nombre": "María",
    "apellido": "García",
    "email": "maria.garcia@example.com",
    "telefono": "+52-555-7654321",
    "tarjeta_id": "TARJ-002",
    "saldo": 200.00,
    "tipo_tarjeta": "estudiante"
}).inserted_id

pasajero3_id = db.pasajeros.insert_one({
    "documento": "11223344",
    "nombre": "Carlos",
    "apellido": "López",
    "email": "carlos.lopez@example.com",
    "telefono": "+52-555-1122334",
    "tarjeta_id": "TARJ-003",
    "saldo": 100.00,
    "tipo_tarjeta": "tercera_edad"
}).inserted_id

print("✅ 3 pasajeros insertados")

# VIAJES DE EJEMPLO
print("🎫 Insertando viajes...")
db.viajes.insert_many([
    {
        "vehiculo_id": "ABC-123",
        "pasajero_id": str(pasajero1_id),
        "ruta_id": str(ruta1_id),
        "parada_subida": "Terminal Norte",
        "parada_bajada": "Centro Histórico",
        "fecha_hora_inicio": "2025-10-09T08:00:00Z",
        "fecha_hora_fin": "2025-10-09T08:45:00Z",
        "costo": 10.50,
        "metodo_pago": "tarjeta"
    },
    {
        "vehiculo_id": "XYZ-789",
        "pasajero_id": str(pasajero2_id),
        "ruta_id": str(ruta1_id),
        "parada_subida": "Estación Metro Insurgentes",
        "parada_bajada": "Centro Histórico",
        "fecha_hora_inicio": "2025-10-09T09:00:00Z",
        "fecha_hora_fin": "2025-10-09T09:30:00Z",
        "costo": 7.50,
        "metodo_pago": "tarjeta"
    },
    {
        "vehiculo_id": "DEF-456",
        "pasajero_id": str(pasajero3_id),
        "ruta_id": str(ruta2_id),
        "parada_subida": "Terminal Central",
        "parada_bajada": None,
        "fecha_hora_inicio": "2025-10-09T10:00:00Z",
        "fecha_hora_fin": None,
        "costo": 5.00,
        "metodo_pago": "efectivo"
    }
])
print("✅ 3 viajes insertados (1 activo)")

# EVENTOS DE MONITOREO
print("📊 Insertando eventos de monitoreo...")
db.monitoreo.insert_many([
    {
        "tipo": "alerta",
        "vehiculo_id": "ABC-123",
        "descripcion": "Vehículo con alta ocupación",
        "ubicacion": {
            "type": "Point",
            "coordinates": [-99.1332, 19.4826]
        },
        "severidad": "info",
        "fecha_hora": "2025-10-09T08:15:00Z",
        "resuelto": True
    },
    {
        "tipo": "incidente",
        "vehiculo_id": "XYZ-789",
        "descripcion": "Vehículo detenido por más de 10 minutos",
        "ubicacion": {
            "type": "Point",
            "coordinates": [-99.1620, 19.4235]
        },
        "severidad": "warning",
        "fecha_hora": "2025-10-09T09:45:00Z",
        "resuelto": False
    },
    {
        "tipo": "alerta",
        "vehiculo_id": "DEF-456",
        "descripcion": "Velocidad superior al límite permitido",
        "ubicacion": {
            "type": "Point",
            "coordinates": [-99.1500, 19.4200]
        },
        "severidad": "error",
        "fecha_hora": "2025-10-09T10:30:00Z",
        "resuelto": False
    }
])
print("✅ 3 eventos de monitoreo insertados")

# ============================================
# RESUMEN
# ============================================

print("\n\n📈 RESUMEN DE LA BASE DE DATOS\n")
print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
print(f"Rutas:      {db.rutas.count_documents({})}")
print(f"Vehículos:  {db.vehiculos.count_documents({})}")
print(f"Pasajeros:  {db.pasajeros.count_documents({})}")
print(f"Viajes:     {db.viajes.count_documents({})}")
print(f"Monitoreo:  {db.monitoreo.count_documents({})}")
print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")

print("\n✨ Base de datos inicializada correctamente!")
print("🌐 API disponible en: http://localhost:5001")
print("📚 Documentación en: README.md y COLECCIONES.md\n")
