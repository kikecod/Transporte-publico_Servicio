#!/usr/bin/env python3
"""
Script para consultar y analizar los datos de monitoreo GPS
"""
from pymongo import MongoClient
from datetime import datetime, timedelta
import json

MONGO_URI = 'mongodb://localhost:27017/'
DB_NAME = 'transporte'

def main():
    client = MongoClient(MONGO_URI)
    db = client[DB_NAME]
    
    print("🔍 Análisis de Datos de Monitoreo GPS")
    print("=" * 60)
    
    # Estadísticas generales
    total_registros = db.monitoreo.count_documents({"tipo": "gps_tracking"})
    print(f"\n📊 Total de registros GPS: {total_registros}")
    
    if total_registros == 0:
        print("⚠️ No hay registros de GPS en la colección monitoreo")
        print("💡 Ejecuta test_gps.py para generar datos")
        client.close()
        return
    
    # Vehículos únicos
    vehiculos = db.monitoreo.distinct("vehiculo_id", {"tipo": "gps_tracking"})
    print(f"🚌 Vehículos rastreados: {len(vehiculos)}")
    for vehiculo in vehiculos:
        count = db.monitoreo.count_documents({
            "tipo": "gps_tracking",
            "vehiculo_id": vehiculo
        })
        print(f"   - {vehiculo}: {count} registros")
    
    # Rutas únicas
    rutas = db.monitoreo.distinct("ruta", {"tipo": "gps_tracking"})
    print(f"\n🛣️ Rutas monitoreadas: {len(rutas)}")
    for ruta in rutas:
        if ruta:
            count = db.monitoreo.count_documents({
                "tipo": "gps_tracking",
                "ruta": ruta
            })
            print(f"   - {ruta}: {count} registros")
    
    # Rango de fechas
    primer_registro = db.monitoreo.find_one(
        {"tipo": "gps_tracking"},
        sort=[("fecha_hora", 1)]
    )
    ultimo_registro = db.monitoreo.find_one(
        {"tipo": "gps_tracking"},
        sort=[("fecha_hora", -1)]
    )
    
    if primer_registro and ultimo_registro:
        print(f"\n📅 Rango de fechas:")
        print(f"   Inicio: {primer_registro['fecha_hora']}")
        print(f"   Fin: {ultimo_registro['fecha_hora']}")
        
        # Calcular duración
        if isinstance(primer_registro['fecha_hora'], datetime) and isinstance(ultimo_registro['fecha_hora'], datetime):
            duracion = ultimo_registro['fecha_hora'] - primer_registro['fecha_hora']
            print(f"   Duración: {duracion}")
    
    # Estadísticas de velocidad
    pipeline = [
        {"$match": {"tipo": "gps_tracking", "velocidad": {"$exists": True}}},
        {"$group": {
            "_id": None,
            "velocidad_promedio": {"$avg": "$velocidad"},
            "velocidad_maxima": {"$max": "$velocidad"},
            "velocidad_minima": {"$min": "$velocidad"}
        }}
    ]
    
    stats = list(db.monitoreo.aggregate(pipeline))
    if stats:
        print(f"\n🚗 Estadísticas de velocidad:")
        print(f"   Promedio: {stats[0]['velocidad_promedio']:.2f} km/h")
        print(f"   Máxima: {stats[0]['velocidad_maxima']:.2f} km/h")
        print(f"   Mínima: {stats[0]['velocidad_minima']:.2f} km/h")
    
    # Últimos 5 registros
    print(f"\n📍 Últimos 5 registros GPS:")
    ultimos = db.monitoreo.find(
        {"tipo": "gps_tracking"}
    ).sort("fecha_hora", -1).limit(5)
    
    for i, registro in enumerate(ultimos, 1):
        print(f"\n   {i}. Vehículo: {registro.get('vehiculo_id')}")
        print(f"      Bus: {registro.get('codigoBus')}")
        print(f"      Ruta: {registro.get('ruta')}")
        print(f"      Velocidad: {registro.get('velocidad')} km/h")
        print(f"      Estado: {registro.get('estado')}")
        print(f"      Ubicación: {registro.get('paradaCercana')}")
        print(f"      Fecha: {registro.get('fecha_hora')}")
    
    # Opción para limpiar datos
    print("\n" + "=" * 60)
    respuesta = input("¿Deseas limpiar todos los registros GPS de monitoreo? (s/N): ")
    
    if respuesta.lower() == 's':
        result = db.monitoreo.delete_many({"tipo": "gps_tracking"})
        print(f"🗑️ {result.deleted_count} registros eliminados")
    else:
        print("✅ Datos conservados")
    
    client.close()

if __name__ == '__main__':
    main()
