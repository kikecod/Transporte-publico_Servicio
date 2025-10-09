from app.contexts.monitoreo.repository import MonitoreoRepository
from datetime import datetime

class MonitoreoService:
    """Servicio que contiene la lógica de negocio de Monitoreo"""
    
    def __init__(self):
        self.repo = MonitoreoRepository()
    
    def crear_evento(self, data):
        """Crea un nuevo evento de monitoreo"""
        # Asegurar que tiene fecha_hora
        if 'fecha_hora' not in data or not data['fecha_hora']:
            data['fecha_hora'] = datetime.utcnow().isoformat()
        
        return self.repo.crear(data)
    
    def obtener_evento(self, evento_id):
        """Obtiene un evento por ID"""
        return self.repo.obtener_por_id(evento_id)
    
    def listar_eventos(self, filtros=None, limit=100, skip=0):
        """Lista todos los eventos con filtros opcionales"""
        return self.repo.listar(filtros, limit, skip)
    
    def actualizar_evento(self, evento_id, data):
        """Actualiza un evento existente"""
        return self.repo.actualizar(evento_id, data)
    
    def eliminar_evento(self, evento_id):
        """Elimina un evento"""
        return self.repo.eliminar(evento_id)
    
    def obtener_eventos_por_vehiculo(self, vehiculo_id):
        """Obtiene todos los eventos de un vehículo"""
        return self.repo.obtener_por_vehiculo(vehiculo_id)
    
    def obtener_eventos_pendientes(self):
        """Obtiene todos los eventos no resueltos"""
        return self.repo.obtener_pendientes()
    
    def obtener_eventos_criticos(self):
        """Obtiene todos los eventos con severidad crítica"""
        return self.repo.obtener_criticos()
    
    def resolver_evento(self, evento_id):
        """Marca un evento como resuelto"""
        return self.repo.actualizar(evento_id, {"resuelto": True})
