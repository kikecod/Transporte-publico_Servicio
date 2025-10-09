from bson import ObjectId
from app.extensions import db

class ViajeRepository:
    """Repositorio para gestionar la persistencia de Viajes"""
    
    def __init__(self):
        pass
    
    @property
    def collection(self):
        """Lazy loading de la colección"""
        return db.db.viajes
    
    def _serialize(self, doc):
        """Convierte ObjectId a string para serialización"""
        if doc and '_id' in doc:
            doc['_id'] = str(doc['_id'])
        if doc and 'vehiculo_id' in doc and isinstance(doc['vehiculo_id'], ObjectId):
            doc['vehiculo_id'] = str(doc['vehiculo_id'])
        if doc and 'pasajero_id' in doc and isinstance(doc['pasajero_id'], ObjectId):
            doc['pasajero_id'] = str(doc['pasajero_id'])
        if doc and 'ruta_id' in doc and isinstance(doc['ruta_id'], ObjectId):
            doc['ruta_id'] = str(doc['ruta_id'])
        return doc
    
    def crear(self, viaje_data):
        """Crea un nuevo viaje"""
        result = self.collection.insert_one(viaje_data)
        viaje_data['_id'] = str(result.inserted_id)
        return viaje_data
    
    def obtener_por_id(self, viaje_id):
        """Obtiene un viaje por su ID"""
        viaje = self.collection.find_one({"_id": ObjectId(viaje_id)})
        return self._serialize(viaje) if viaje else None
    
    def listar(self, filtros=None, limit=100, skip=0):
        """Lista viajes con filtros opcionales"""
        query = filtros or {}
        viajes = self.collection.find(query).skip(skip).limit(limit)
        return [self._serialize(viaje) for viaje in viajes]
    
    def actualizar(self, viaje_id, data):
        """Actualiza un viaje existente"""
        self.collection.update_one(
            {"_id": ObjectId(viaje_id)},
            {"$set": data}
        )
        return self.obtener_por_id(viaje_id)
    
    def eliminar(self, viaje_id):
        """Elimina un viaje"""
        result = self.collection.delete_one({"_id": ObjectId(viaje_id)})
        return result.deleted_count > 0
    
    def obtener_por_pasajero(self, pasajero_id, limit=50):
        """Obtiene los viajes de un pasajero específico"""
        viajes = self.collection.find({"pasajero_id": pasajero_id}).sort("fecha_hora_inicio", -1).limit(limit)
        return [self._serialize(viaje) for viaje in viajes]
    
    def obtener_por_vehiculo(self, vehiculo_id, limit=50):
        """Obtiene los viajes de un vehículo específico"""
        viajes = self.collection.find({"vehiculo_id": vehiculo_id}).sort("fecha_hora_inicio", -1).limit(limit)
        return [self._serialize(viaje) for viaje in viajes]
    
    def obtener_viajes_activos(self):
        """Obtiene todos los viajes que aún no han finalizado"""
        viajes = self.collection.find({"fecha_hora_fin": None})
        return [self._serialize(viaje) for viaje in viajes]
    
    def obtener_estadisticas_ruta(self, ruta_id):
        """Obtiene estadísticas de viajes por ruta"""
        pipeline = [
            {"$match": {"ruta_id": ruta_id}},
            {"$group": {
                "_id": "$ruta_id",
                "total_viajes": {"$sum": 1},
                "ingreso_total": {"$sum": "$costo"},
                "costo_promedio": {"$avg": "$costo"}
            }}
        ]
        result = list(self.collection.aggregate(pipeline))
        return result[0] if result else None
