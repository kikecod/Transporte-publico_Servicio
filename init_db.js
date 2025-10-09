// Script de inicialización de MongoDB
// Ejecutar con: mongosh < init_db.js

use transporte;

print("🚀 Iniciando configuración de base de datos 'transporte'...");

// ============================================
// CREAR ÍNDICES OPTIMIZADOS
// ============================================

print("\n📊 Creando índices para colección 'rutas'...");
db.rutas.createIndex({ "codigo": 1 }, { unique: true });
db.rutas.createIndex({ "activa": 1 });
db.rutas.createIndex({ "paradas.ubicacion": "2dsphere" });
print("✅ Índices de rutas creados");

print("\n🚌 Creando índices para colección 'vehiculos'...");
db.vehiculos.createIndex({ "placa": 1 }, { unique: true });
db.vehiculos.createIndex({ "ruta_id": 1 });
db.vehiculos.createIndex({ "ubicacion": "2dsphere" });
db.vehiculos.createIndex({ "estado": 1 });
print("✅ Índices de vehículos creados");

print("\n👥 Creando índices para colección 'pasajeros'...");
db.pasajeros.createIndex({ "documento": 1 }, { unique: true });
db.pasajeros.createIndex({ "tarjeta_id": 1 }, { unique: true });
db.pasajeros.createIndex({ "tipo_tarjeta": 1 });
print("✅ Índices de pasajeros creados");

print("\n🎫 Creando índices para colección 'viajes'...");
db.viajes.createIndex({ "pasajero_id": 1, "fecha_hora_inicio": -1 });
db.viajes.createIndex({ "vehiculo_id": 1, "fecha_hora_inicio": -1 });
db.viajes.createIndex({ "ruta_id": 1 });
db.viajes.createIndex({ "fecha_hora_fin": 1 });
print("✅ Índices de viajes creados");

print("\n📊 Creando índices para colección 'monitoreo'...");
db.monitoreo.createIndex({ "vehiculo_id": 1, "fecha_hora": -1 });
db.monitoreo.createIndex({ "severidad": 1, "resuelto": 1 });
db.monitoreo.createIndex({ "fecha_hora": -1 });
db.monitoreo.createIndex({ "ubicacion": "2dsphere" });
print("✅ Índices de monitoreo creados");

// ============================================
// INSERTAR DATOS DE EJEMPLO
// ============================================

print("\n\n🌱 Insertando datos de ejemplo...\n");

// Limpiar colecciones existentes
db.rutas.deleteMany({});
db.vehiculos.deleteMany({});
db.pasajeros.deleteMany({});
db.viajes.deleteMany({});
db.monitoreo.deleteMany({});

// RUTAS DE EJEMPLO
print("🚏 Insertando rutas...");
const ruta1 = db.rutas.insertOne({
  nombre: "Ruta Expresa Centro",
  codigo: "RE-001",
  origen: "Terminal Norte",
  destino: "Centro Histórico",
  paradas: [
    {
      nombre: "Terminal Norte",
      ubicacion: {
        type: "Point",
        coordinates: [-99.1332, 19.4826]
      },
      orden: 1
    },
    {
      nombre: "Estación Metro Insurgentes",
      ubicacion: {
        type: "Point",
        coordinates: [-99.1620, 19.4235]
      },
      orden: 2
    },
    {
      nombre: "Reforma",
      ubicacion: {
        type: "Point",
        coordinates: [-99.1677, 19.4269]
      },
      orden: 3
    },
    {
      nombre: "Centro Histórico",
      ubicacion: {
        type: "Point",
        coordinates: [-99.1332, 19.4326]
      },
      orden: 4
    }
  ],
  horarios: ["06:00", "07:00", "08:00", "09:00", "10:00", "11:00"],
  frecuencia_minutos: 15,
  activa: true
});

const ruta2 = db.rutas.insertOne({
  nombre: "Ruta Sur",
  codigo: "RS-002",
  origen: "Terminal Central",
  destino: "Universidad",
  paradas: [
    {
      nombre: "Terminal Central",
      ubicacion: {
        type: "Point",
        coordinates: [-99.1500, 19.4200]
      },
      orden: 1
    },
    {
      nombre: "Centro Comercial",
      ubicacion: {
        type: "Point",
        coordinates: [-99.1550, 19.3950]
      },
      orden: 2
    },
    {
      nombre: "Universidad",
      ubicacion: {
        type: "Point",
        coordinates: [-99.1800, 19.3500]
      },
      orden: 3
    }
  ],
  horarios: ["06:30", "08:00", "10:00", "12:00", "14:00"],
  frecuencia_minutos: 20,
  activa: true
});

print("✅ 2 rutas insertadas");

// VEHÍCULOS DE EJEMPLO
print("🚌 Insertando vehículos...");
db.vehiculos.insertMany([
  {
    placa: "ABC-123",
    ruta_id: ruta1.insertedId,
    capacidad: 40,
    tipo: "bus",
    estado: "activo",
    ubicacion: {
      type: "Point",
      coordinates: [-99.1332, 19.4826]
    },
    velocidad: 35.5,
    ocupacion: 15,
    ultima_actualizacion: new Date().toISOString()
  },
  {
    placa: "XYZ-789",
    ruta_id: ruta1.insertedId,
    capacidad: 40,
    tipo: "bus",
    estado: "activo",
    ubicacion: {
      type: "Point",
      coordinates: [-99.1620, 19.4235]
    },
    velocidad: 42.0,
    ocupacion: 25,
    ultima_actualizacion: new Date().toISOString()
  },
  {
    placa: "DEF-456",
    ruta_id: ruta2.insertedId,
    capacidad: 30,
    tipo: "microbus",
    estado: "activo",
    ubicacion: {
      type: "Point",
      coordinates: [-99.1500, 19.4200]
    },
    velocidad: 30.0,
    ocupacion: 10,
    ultima_actualizacion: new Date().toISOString()
  }
]);
print("✅ 3 vehículos insertados");

// PASAJEROS DE EJEMPLO
print("👥 Insertando pasajeros...");
const pasajero1 = db.pasajeros.insertOne({
  documento: "12345678",
  nombre: "Juan",
  apellido: "Pérez",
  email: "juan.perez@example.com",
  telefono: "+52-555-1234567",
  tarjeta_id: "TARJ-001",
  saldo: 150.00,
  tipo_tarjeta: "regular"
});

const pasajero2 = db.pasajeros.insertOne({
  documento: "87654321",
  nombre: "María",
  apellido: "García",
  email: "maria.garcia@example.com",
  telefono: "+52-555-7654321",
  tarjeta_id: "TARJ-002",
  saldo: 200.00,
  tipo_tarjeta: "estudiante"
});

const pasajero3 = db.pasajeros.insertOne({
  documento: "11223344",
  nombre: "Carlos",
  apellido: "López",
  email: "carlos.lopez@example.com",
  telefono: "+52-555-1122334",
  tarjeta_id: "TARJ-003",
  saldo: 100.00,
  tipo_tarjeta: "tercera_edad"
});

print("✅ 3 pasajeros insertados");

// VIAJES DE EJEMPLO
print("🎫 Insertando viajes...");
db.viajes.insertMany([
  {
    vehiculo_id: "ABC-123",
    pasajero_id: pasajero1.insertedId,
    ruta_id: ruta1.insertedId,
    parada_subida: "Terminal Norte",
    parada_bajada: "Centro Histórico",
    fecha_hora_inicio: new Date("2025-10-09T08:00:00Z"),
    fecha_hora_fin: new Date("2025-10-09T08:45:00Z"),
    costo: 10.50,
    metodo_pago: "tarjeta"
  },
  {
    vehiculo_id: "XYZ-789",
    pasajero_id: pasajero2.insertedId,
    ruta_id: ruta1.insertedId,
    parada_subida: "Estación Metro Insurgentes",
    parada_bajada: "Centro Histórico",
    fecha_hora_inicio: new Date("2025-10-09T09:00:00Z"),
    fecha_hora_fin: new Date("2025-10-09T09:30:00Z"),
    costo: 7.50,
    metodo_pago: "tarjeta"
  },
  {
    vehiculo_id: "DEF-456",
    pasajero_id: pasajero3.insertedId,
    ruta_id: ruta2.insertedId,
    parada_subida: "Terminal Central",
    parada_bajada: null,
    fecha_hora_inicio: new Date("2025-10-09T10:00:00Z"),
    fecha_hora_fin: null,
    costo: 5.00,
    metodo_pago: "efectivo"
  }
]);
print("✅ 3 viajes insertados (1 activo)");

// EVENTOS DE MONITOREO
print("📊 Insertando eventos de monitoreo...");
db.monitoreo.insertMany([
  {
    tipo: "alerta",
    vehiculo_id: "ABC-123",
    descripcion: "Vehículo con alta ocupación",
    ubicacion: {
      type: "Point",
      coordinates: [-99.1332, 19.4826]
    },
    severidad: "info",
    fecha_hora: new Date("2025-10-09T08:15:00Z"),
    resuelto: true
  },
  {
    tipo: "incidente",
    vehiculo_id: "XYZ-789",
    descripcion: "Vehículo detenido por más de 10 minutos",
    ubicacion: {
      type: "Point",
      coordinates: [-99.1620, 19.4235]
    },
    severidad: "warning",
    fecha_hora: new Date("2025-10-09T09:45:00Z"),
    resuelto: false
  },
  {
    tipo: "alerta",
    vehiculo_id: "DEF-456",
    descripcion: "Velocidad superior al límite permitido",
    ubicacion: {
      type: "Point",
      coordinates: [-99.1500, 19.4200]
    },
    severidad: "error",
    fecha_hora: new Date("2025-10-09T10:30:00Z"),
    resuelto: false
  }
]);
print("✅ 3 eventos de monitoreo insertados");

// ============================================
// RESUMEN
// ============================================

print("\n\n📈 RESUMEN DE LA BASE DE DATOS\n");
print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
print(`Rutas:      ${db.rutas.countDocuments()}`);
print(`Vehículos:  ${db.vehiculos.countDocuments()}`);
print(`Pasajeros:  ${db.pasajeros.countDocuments()}`);
print(`Viajes:     ${db.viajes.countDocuments()}`);
print(`Monitoreo:  ${db.monitoreo.countDocuments()}`);
print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

print("\n✨ Base de datos inicializada correctamente!");
print("🌐 API disponible en: http://localhost:5001");
print("📚 Documentación en: README.md y COLECCIONES.md\n");
