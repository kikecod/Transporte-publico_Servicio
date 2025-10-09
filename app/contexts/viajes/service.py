from app.contexts.viajes.repository import ViajeRepository
from app.contexts.viajes.domain import Viaje
from datetime import datetime

class ViajeService:
    """Servicio que contiene la lógica de negocio de Viajes"""
    
    def __init__(self):
        self.repo = ViajeRepository()
    
    def iniciar_viaje(self, data):
        """Inicia un nuevo viaje"""
        viaje = Viaje(
            vehiculo_id=data.get('vehiculo_id'),
            pasajero_id=data.get('pasajero_id'),
            ruta_id=data.get('ruta_id'),
            parada_subida=data.get('parada_subida'),
            costo=data.get('costo'),
            metodo_pago=data.get('metodo_pago', 'tarjeta')
        )
        
        viaje_dict = viaje.to_dict()
        viaje_dict.pop('_id', None)  # Remover _id None antes de insertar
        
        return self.repo.crear(viaje_dict)
    
    def finalizar_viaje(self, viaje_id, parada_bajada):
        """Finaliza un viaje existente"""
        viaje_data = self.repo.obtener_por_id(viaje_id)
        
        if not viaje_data:
            return None
        
        if viaje_data.get('fecha_hora_fin'):
            raise ValueError("El viaje ya ha sido finalizado")
        
        data_actualizacion = {
            'parada_bajada': parada_bajada,
            'fecha_hora_fin': datetime.utcnow().isoformat()
        }
        
        return self.repo.actualizar(viaje_id, data_actualizacion)
    
    def obtener_viaje(self, viaje_id):
        """Obtiene un viaje por ID"""
        return self.repo.obtener_por_id(viaje_id)
    
    def listar_viajes(self, filtros=None, limit=100, skip=0):
        """Lista todos los viajes con filtros opcionales"""
        return self.repo.listar(filtros, limit, skip)
    
    def obtener_historial_pasajero(self, pasajero_id, limit=50):
        """Obtiene el historial de viajes de un pasajero"""
        return self.repo.obtener_por_pasajero(pasajero_id, limit)
    
    def obtener_historial_vehiculo(self, vehiculo_id, limit=50):
        """Obtiene el historial de viajes de un vehículo"""
        return self.repo.obtener_por_vehiculo(vehiculo_id, limit)
    
    def obtener_viajes_en_curso(self):
        """Obtiene todos los viajes activos (no finalizados)"""
        return self.repo.obtener_viajes_activos()
    
    def obtener_estadisticas(self, ruta_id):
        """Obtiene estadísticas de viajes por ruta"""
        return self.repo.obtener_estadisticas_ruta(ruta_id)
    
    def cancelar_viaje(self, viaje_id):
        """Cancela (elimina) un viaje"""
        return self.repo.eliminar(viaje_id)
