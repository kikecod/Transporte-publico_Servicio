from bson import ObjectId
from app.extensions import db

class MonitoreoRepository:
    """Repositorio para gestionar la persistencia de eventos de Monitoreo"""
    
    def __init__(self):
        pass
    
    @property
    def collection(self):
        """Lazy loading de la colección"""
        return db.db.monitoreo
    
    def _serialize(self, doc):
        """Convierte ObjectId a string para serialización"""
        if doc and '_id' in doc:
            doc['_id'] = str(doc['_id'])
        if doc and 'vehiculo_id' in doc and isinstance(doc.get('vehiculo_id'), ObjectId):
            doc['vehiculo_id'] = str(doc['vehiculo_id'])
        return doc
    
    def crear(self, data):
        """Crea un nuevo evento de monitoreo"""
        result = self.collection.insert_one(data)
        data['_id'] = str(result.inserted_id)
        return data
    
    def obtener_por_id(self, evento_id):
        """Obtiene un evento por su ID"""
        evento = self.collection.find_one({"_id": ObjectId(evento_id)})
        return self._serialize(evento) if evento else None
    
    def listar(self, filtros=None, limit=100, skip=0):
        """Lista eventos con filtros opcionales"""
        query = filtros or {}
        eventos = self.collection.find(query).skip(skip).limit(limit).sort("fecha_hora", -1)
        return [self._serialize(evento) for evento in eventos]
    
    def actualizar(self, evento_id, data):
        """Actualiza un evento existente"""
        self.collection.update_one(
            {"_id": ObjectId(evento_id)},
            {"$set": data}
        )
        return self.obtener_por_id(evento_id)
    
    def eliminar(self, evento_id):
        """Elimina un evento"""
        result = self.collection.delete_one({"_id": ObjectId(evento_id)})
        return result.deleted_count > 0
    
    def obtener_por_vehiculo(self, vehiculo_id):
        """Obtiene todos los eventos de un vehículo específico"""
        eventos = self.collection.find({"vehiculo_id": vehiculo_id}).sort("fecha_hora", -1)
        return [self._serialize(evento) for evento in eventos]
    
    def obtener_pendientes(self):
        """Obtiene todos los eventos no resueltos"""
        eventos = self.collection.find({"resuelto": False}).sort("fecha_hora", -1)
        return [self._serialize(evento) for evento in eventos]
    
    def obtener_criticos(self):
        """Obtiene todos los eventos con severidad crítica"""
        eventos = self.collection.find({"severidad": "critical"}).sort("fecha_hora", -1)
        return [self._serialize(evento) for evento in eventos]
