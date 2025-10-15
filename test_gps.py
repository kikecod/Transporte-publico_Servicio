# gps_simulator.py - Simulador GPS integrado con MongoDB y backend
# Requisitos: pip install requests geopy pymongo
import requests
import time
import math
import json
import random
from datetime import datetime
from geopy.distance import geodesic
from pymongo import MongoClient

# Configuración
MONGO_URI = 'mongodb://localhost:27017/'
DB_NAME = 'transporte'
API_BASE = 'http://localhost:5001/api'
OSRM_URL = "http://router.project-osrm.org/route/v1/driving/{lon1},{lat1};{lon2},{lat2}?overview=full&geometries=geojson"

# Parámetros de simulación
STEP_METERS = 150  # Aumentado para pasos más largos y visibles
DEFAULT_SPEED_KMH = 35  # velocidad promedio más realista para transporte público

class GPSSimulator:
    def __init__(self):
        self.client = MongoClient(MONGO_URI)
        self.db = self.client[DB_NAME]
        
    def load_data_from_mongo(self):
        """Carga buses, rutas y paradas desde MongoDB"""
        print("📊 Cargando datos desde MongoDB...")
        
        # Obtener buses operativos
        buses = list(self.db.buses.find({"estado": "operativo"}))
        print(f"   🚌 {len(buses)} buses operativos encontrados")
        
        # Obtener rutas activas con paradas
        rutas = list(self.db.rutas.find({"estado":"activa"}))
        print(f"   🛣️ {len(rutas)} rutas activas encontradas")
        
        # Obtener todas las paradas
        paradas = list(self.db.paradas.find())
        paradas_dict = {str(p["_id"]): p for p in paradas}
        print(f"   📍 {len(paradas)} paradas encontradas")
        
        return buses, rutas, paradas_dict
    
    def get_paradas_coordinates(self, ruta, paradas_dict):
        """Obtiene coordenadas de paradas de una ruta en orden"""
        coords = []
        
        if not ruta.get('paradasOrdenadas'):
            return coords
            
        # Ordenar paradas por orden
        paradas_ordenadas = sorted(ruta['paradasOrdenadas'], key=lambda x: x.get('orden', 0))
        
        for parada_info in paradas_ordenadas:
            parada_id = str(parada_info.get('idParada'))
            parada = paradas_dict.get(parada_id)
            
            if parada and parada.get('ubicacion', {}).get('coordinates'):
                # MongoDB tiene [lat, lng] en tu caso, convertir a (lat, lng) para geopy
                lat, lng = parada['ubicacion']['coordinates']
                coords.append((lat, lng))
                
        return coords
    
    def cleanup(self):
        """Limpia recursos"""
        if hasattr(self, 'client') and self.client:
            self.client.close()

def get_route(start, end):
    """Obtiene ruta desde OSRM entre dos puntos"""
    try:
        url = OSRM_URL.format(lon1=start[1], lat1=start[0], lon2=end[1], lat2=end[0])
        r = requests.get(url, timeout=10)
        r.raise_for_status()
        data = r.json()
        
        if data['routes']:
            coords = data['routes'][0]['geometry']['coordinates']
            # convert to list of (lat, lon)
            route = [(c[1], c[0]) for c in coords]
            return route
    except Exception as e:
        print(f"   ⚠️ Error OSRM: {e}, usando línea recta")
        
    # Fallback: línea recta
    return [start, end]

def build_full_route(paradas_coords):
    """Construye ruta completa conectando todas las paradas"""
    if len(paradas_coords) < 2:
        return paradas_coords
        
    full_route = []
    
    for i in range(len(paradas_coords) - 1):
        start = paradas_coords[i]
        end = paradas_coords[i + 1]
        
        # Obtener ruta entre paradas
        segment = get_route(start, end)
        
        # Agregar segmento (evitando duplicar puntos)
        if i == 0:
            full_route.extend(segment)
        else:
            full_route.extend(segment[1:])  # Omitir primer punto para evitar duplicados
            
    return full_route

def create_vehicle_data(bus, ruta, ubicacion, velocidad=None, paradas_coords=None, paradas_dict=None):
    """Crea estructura de datos para el vehículo"""
    if velocidad is None:
        velocidad = random.uniform(15, 40)
    
    # Calcular parada más cercana con nombre real
    parada_cercana = f"Ruta {ruta.get('nombreRuta', ruta.get('nombre', 'N/A'))}"
    if paradas_coords and len(paradas_coords) > 0 and paradas_dict:
        # Encontrar la parada más cercana
        min_distance = float('inf')
        closest_parada_idx = 0
        for i, parada_pos in enumerate(paradas_coords):
            distance = segment_length(ubicacion, parada_pos)
            if distance < min_distance:
                min_distance = distance
                closest_parada_idx = i
        
        # Buscar el nombre real de la parada más cercana
        if ruta.get('paradasOrdenadas') and closest_parada_idx < len(ruta['paradasOrdenadas']):
            parada_ordenada = sorted(ruta['paradasOrdenadas'], key=lambda x: x.get('orden', 0))[closest_parada_idx]
            parada_id = str(parada_ordenada.get('idParada'))
            parada_info = paradas_dict.get(parada_id)
            
            if parada_info and parada_info.get('nombreParada'):
                # Usar el nombre real de la parada
                nombre_parada = parada_info['nombreParada']
                distancia_metros = int(min_distance)
                if distancia_metros < 50:
                    parada_cercana = f"En: {nombre_parada}"
                elif distancia_metros < 200:
                    parada_cercana = f"Cerca de: {nombre_parada} ({distancia_metros}m)"
                else:
                    parada_cercana = f"Hacia: {nombre_parada} ({distancia_metros}m)"
            else:
                parada_cercana = f"Parada {closest_parada_idx + 1} - {ruta.get('nombreRuta', ruta.get('nombre', 'N/A'))}"
        
    return {
        "_id": f"SIM_{bus['_id']}",  # Prefijo SIM_ para identificar datos de simulación
        "placa": bus["placa"],
        "codigoBus": bus.get("codigoBus", f"BUS-{random.randint(100, 999)}"),
        "modelo": bus.get("modelo", "Modelo Genérico"),
        "capacidad": bus.get("capacidad", 40),
        "ruta_id": str(ruta["_id"]),
        "rutaAsignada": {
            "nombreRuta": ruta.get("nombreRuta", ruta.get("nombre", "Ruta Sin Nombre")),
            "color": ruta.get("color", "#3B82F6")
        },
        "estado": "en_ruta" if velocidad > 5 else "parado",
        "ubicacion": {
            "type": "Point",
            "coordinates": [ubicacion[0], ubicacion[1]]  # [lat, lng] corregido
        },
        "velocidad": round(velocidad, 1),  # Redondear velocidad
        "pasajeros": random.randint(5, bus.get("capacidad", 40)),
        "combustible": random.uniform(30, 100),
        "temperatura": random.uniform(75, 95),
        "paradaCercana": parada_cercana,
        "ultima_actualizacion": datetime.utcnow().isoformat()
    }

def save_to_monitoreo(mongo_db, vehiculo_data):
    """Guarda el registro GPS en la colección monitoreo de MongoDB"""
    try:
        monitoreo_doc = {
            "tipo": "gps_tracking",
            "vehiculo_id": vehiculo_data.get('placa'),  # Usar placa como referencia
            "bus_id": vehiculo_data.get('_id'),  # ID del bus en sistema
            "codigoBus": vehiculo_data.get('codigoBus'),
            "ruta": vehiculo_data.get('rutaAsignada', {}).get('nombreRuta'),
            "ruta_id": vehiculo_data.get('ruta_id'),
            "descripcion": f"Posición GPS: {vehiculo_data.get('paradaCercana', 'En ruta')}",
            "ubicacion": vehiculo_data.get('ubicacion'),
            "velocidad": vehiculo_data.get('velocidad'),
            "estado": vehiculo_data.get('estado'),
            "pasajeros": vehiculo_data.get('pasajeros'),
            "combustible": vehiculo_data.get('combustible'),
            "temperatura": vehiculo_data.get('temperatura'),
            "paradaCercana": vehiculo_data.get('paradaCercana'),
            "severidad": "info",  # Tracking normal
            "fecha_hora": datetime.utcnow(),
            "resuelto": True  # Los tracking GPS no necesitan resolución
        }
        
        mongo_db.monitoreo.insert_one(monitoreo_doc)
        return True
    except Exception as e:
        # No imprimir error para no saturar, solo retornar False
        return False

def send_to_backend(vehiculo_data, is_update=False, mongo_db=None):
    """Envía datos al backend y guarda en MongoDB"""
    try:
        if is_update:
            # Para updates, usar el endpoint que actualiza directamente Redis
            url = f"{API_BASE}/vehiculos/{vehiculo_data['_id']}"
            response = requests.put(url, json=vehiculo_data, timeout=1)  # Timeout reducido
        else:
            url = f"{API_BASE}/vehiculos/"
            response = requests.post(url, json=vehiculo_data, timeout=1)  # Timeout reducido
            
        if response.status_code in [200, 201]:
            # Si el envío fue exitoso, también guardar en MongoDB
            if mongo_db is not None and is_update:  # Solo guardar updates (no el registro inicial)
                save_to_monitoreo(mongo_db, vehiculo_data)
            return True
        elif response.status_code == 500 and 'DuplicateKeyError' in response.text:
            # Si el vehículo ya existe, intentar actualizar en su lugar
            print(f"   ⚠️ Vehículo ya existe, actualizando en su lugar...")
            url = f"{API_BASE}/vehiculos/{vehiculo_data['_id']}"
            response = requests.put(url, json=vehiculo_data, timeout=1)
            if response.status_code in [200, 201]:
                print(f"   ✅ Vehículo actualizado exitosamente")
                if mongo_db is not None:
                    save_to_monitoreo(mongo_db, vehiculo_data)
                return True
            else:
                print(f"   ❌ Error al actualizar: {response.status_code}")
                return False
        else:
            print(f"   ❌ Error API {response.status_code}: {response.text[:200]}...")
            return False
            
    except Exception as e:
        print(f"   ❌ Error enviando datos: {e}")
        return False

def simulate_bus_on_route(bus, ruta, paradas_dict, duration_minutes=30, mongo_db=None):
    """Simula un bus en una ruta específica"""
    print(f"\n🚌 Iniciando simulación: {bus['placa']} en {ruta.get('nombreRuta', ruta.get('nombre', 'Ruta'))}")
    
    # Crear instancia del simulador para acceder a los métodos
    simulator = GPSSimulator()
    
    # Obtener coordenadas de paradas
    paradas_coords = simulator.get_paradas_coordinates(ruta, paradas_dict)
    
    if len(paradas_coords) < 2:
        print(f"   ⚠️ Ruta {ruta.get('nombreRuta', ruta.get('nombre'))} no tiene suficientes paradas válidas")
        return
        
    print(f"   📍 Ruta con {len(paradas_coords)} paradas")
    
    # Construir ruta completa
    full_route = build_full_route(paradas_coords)
    print(f"   🛣️ Ruta completa con {len(full_route)} puntos")
    
    # Densificar ruta
    dense_route = densify_route(full_route, STEP_METERS)
    print(f"   🎯 Ruta densificada: {len(dense_route)} puntos (~cada {STEP_METERS}m)")
    
    # Crear vehículo inicial con velocidad realista
    initial_location = dense_route[0]
    initial_speed = random.uniform(20, 40)  # Velocidad inicial realista
    vehiculo_data = create_vehicle_data(bus, ruta, initial_location, initial_speed, paradas_coords, paradas_dict)
    
    # Registrar vehículo en backend
    if not send_to_backend(vehiculo_data, is_update=False, mongo_db=mongo_db):
        print(f"   ❌ No se pudo registrar vehículo {bus['placa']}")
        return
        
    print(f"   ✅ Vehículo registrado en backend")
    
    # Guardar el ID del vehículo para actualizaciones
    vehiculo_id = vehiculo_data['_id']
    
    # Simular movimiento
    start_time = time.time()
    route_cycle = 0
    
    while True:
        # Verificar tiempo límite
        elapsed_minutes = (time.time() - start_time) / 60
        if elapsed_minutes >= duration_minutes:
            print(f"   ⏱️ Tiempo límite alcanzado ({duration_minutes} min)")
            break
            
        for i, current_pos in enumerate(dense_route):
            # Verificar tiempo límite en cada posición
            elapsed_minutes = (time.time() - start_time) / 60
            if elapsed_minutes >= duration_minutes:
                print(f"   ⏱️ Tiempo límite alcanzado ({duration_minutes} min)")
                break
                
            # Calcular velocidad variable (corregido)
            base_speed = DEFAULT_SPEED_KMH
            speed_variation = random.uniform(0.7, 1.3)  # Factor entre 0.7x y 1.3x la velocidad base
            current_speed = base_speed * speed_variation
            
            # Debug: mostrar cálculo de velocidad cada 50 iteraciones (ultra reducido)
            if i % 50 == 0:
                print(f"   🐛 Velocidad: {current_speed:.1f} km/h")
            
            # Simular paradas ocasionales
            if random.random() < 0.02:  # 2% probabilidad de parar (muy reducido)
                current_speed = random.uniform(0, 5)
                print(f"   ⏸️ Bus {bus['placa']} parada: {current_speed:.1f} km/h")
                
            # Actualizar datos del vehículo
            vehiculo_data = create_vehicle_data(bus, ruta, current_pos, current_speed, paradas_coords, paradas_dict)
            # Asegurar que usamos el mismo ID
            vehiculo_data['_id'] = vehiculo_id
            
            # Enviar actualización (ahora también guarda en MongoDB)
            success = send_to_backend(vehiculo_data, is_update=True, mongo_db=mongo_db)
            
            # Mostrar progreso cada 5 actualizaciones (más frecuente para ver saltos)
            if success and i % 5 == 0:
                cycle_info = f"V{route_cycle + 1}" if route_cycle > 0 else ""
                parada_info = vehiculo_data.get('paradaCercana', 'Sin parada')
                print(f"   📡 {bus['placa']}: {i+1}/{len(dense_route)} {cycle_info} - {current_speed:.1f}km/h - {parada_info}")
            elif not success:
                print(f"   ❌ {bus['placa']}: Error pos {i+1}")
                
            # Tiempo de espera para saltos más visibles
            if i < len(dense_route) - 1:
                # Tiempo más largo para que se vean mejor los saltos
                wait_time = 0.3  # 300ms para saltos más visibles
                
                # Debug muy esporádico
                if i % 10 == 0:
                    parada_info = vehiculo_data.get('paradaCercana', 'Sin info')
                    print(f"   ⚡ Salto largo: {current_speed:.1f}km/h - {parada_info}")
                
                time.sleep(wait_time)
        
        # Completó una vuelta
        route_cycle += 1
        print(f"   🔄 {bus['placa']} completó vuelta {route_cycle}")
        
        # Verificar si debemos continuar
        elapsed_minutes = (time.time() - start_time) / 60
        if elapsed_minutes >= duration_minutes:
            break
            
    print(f"   🏁 Simulación completada para {bus['placa']}")
    simulator.cleanup()

def run_simulation(num_buses=3, duration_minutes=15):
    """Ejecuta simulación principal"""
    print("🚀 Iniciando simulador GPS con datos reales de MongoDB")
    print("=" * 60)
    
    # Limpiar Redis antes de empezar la simulación
    print("🧹 Limpiando datos previos de simulación...")
    try:
        clear_url = f"{API_BASE}/vehiculos/simulation/clear"
        response = requests.delete(clear_url, timeout=5)
        if response.status_code == 200:
            result = response.json()
            print(f"   ✅ {result.get('count', 0)} vehículos anteriores eliminados de Redis")
        else:
            print(f"   ⚠️ No se pudo limpiar automáticamente: {response.status_code}")
    except Exception as e:
        print(f"   ⚠️ Error limpiando datos previos: {e}")
    
    # Crear simulador
    simulator = GPSSimulator()
    
    try:
        # Cargar datos
        buses, rutas, paradas_dict = simulator.load_data_from_mongo()
        
        if not buses:
            print("❌ No hay buses operativos en MongoDB")
            return
            
        if not rutas:
            print("❌ No hay rutas activas en MongoDB")
            return
            
        # Seleccionar buses para simular
        buses_to_simulate = buses[:num_buses]
        print(f"\n🎯 Simulando {len(buses_to_simulate)} buses por {duration_minutes} minutos")
        print(f"📊 Usando {len(rutas)} rutas disponibles")
        print(f"💾 Guardando tracking GPS en colección 'monitoreo'")
        
        # Simular cada bus en una ruta
        for i, bus in enumerate(buses_to_simulate):
            # Asignar ruta (rotar entre rutas disponibles)
            ruta = rutas[i % len(rutas)]
            
            try:
                # Pasar la referencia de la base de datos para guardar en monitoreo
                simulate_bus_on_route(bus, ruta, paradas_dict, duration_minutes, mongo_db=simulator.db)
            except KeyboardInterrupt:
                print(f"\n🛑 Simulación interrumpida por el usuario")
                break
            except Exception as e:
                print(f"❌ Error simulando {bus['placa']}: {e}")
                continue
                
        print("\n✅ Simulación completada!")
        
        # Mostrar estadísticas de monitoreo
        try:
            total_records = simulator.db.monitoreo.count_documents({"tipo": "gps_tracking"})
            print(f"📊 Total de registros GPS guardados en monitoreo: {total_records}")
        except Exception as e:
            print(f"⚠️ No se pudo obtener estadísticas: {e}")
        
        print("🧹 Limpiando datos de simulación...")
        
        # Limpiar datos de Redis
        try:
            clear_url = f"{API_BASE}/vehiculos/simulation/clear"
            response = requests.delete(clear_url, timeout=5)
            if response.status_code == 200:
                result = response.json()
                print(f"   ✅ {result.get('count', 0)} vehículos eliminados de Redis")
            else:
                print(f"   ⚠️ No se pudo limpiar automáticamente")
        except Exception as e:
            print(f"   ⚠️ Error limpiando datos: {e}")
        
        print("🗺️ Datos de simulación limpiados")
        
    finally:
        simulator.cleanup()

def segment_length(a, b):
    """Calcula distancia entre dos puntos (lat, lon)"""
    return geodesic(a, b).meters

def interpolate_point(a, b, fraction):
    """Interpolación lineal entre dos puntos (lat, lon)"""
    lat = a[0] + (b[0] - a[0]) * fraction
    lon = a[1] + (b[1] - a[1]) * fraction
    return (lat, lon)

def densify_route(route, step_meters):
    """Convierte la ruta (puntos sueltos) en puntos cada step_meters."""
    if len(route) < 2:
        return route
        
    densified = []
    for i in range(len(route)-1):
        a = route[i]
        b = route[i+1]
        seg_len = segment_length(a,b)
        if seg_len == 0:
            continue
        # Asegurar pasos más largos - reducir densidad para movimientos más visibles
        n_steps = max(5, int(math.ceil(seg_len / step_meters)))  # Reducido de 15 a 5
        for s in range(n_steps):
            frac = s / n_steps
            p = interpolate_point(a, b, frac)
            densified.append(p)
    # añadir el último punto
    densified.append(route[-1])
    
    # Si tenemos pocos puntos, generar algunos adicionales pero con saltos más grandes
    if len(densified) < 20:  # Reducido de 50 a 20 para menos densidad
        print(f"   🔄 Generando puntos adicionales con saltos más grandes...")
        extended_route = []
        for i in range(len(densified)-1):
            a = densified[i]
            b = densified[i+1]
            # Agregar solo 3 puntos entre cada par (reducido de 8 a 3)
            for s in range(3):
                frac = s / 3
                p = interpolate_point(a, b, frac)
                extended_route.append(p)
        extended_route.append(densified[-1])
        densified = extended_route
    
    return densified

def main():
    """Función principal"""
    print("🚀 Simulador GPS para Sistema de Transporte Público")
    print("💡 Para personalizar: modificar num_buses y duration_minutes en el código")
    print("-" * 60)
    
    try:
        # Ejecutar simulación con duración reducida para pruebas rápidas
        # Parámetros: número de buses, duración en minutos
        run_simulation(num_buses=2, duration_minutes=5)  # Reducido para pruebas rápidas
        
    except KeyboardInterrupt:
        print("\n🛑 Simulación detenida por el usuario")
    except Exception as e:
        print(f"❌ Error general: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    main()
