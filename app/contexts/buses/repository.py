from bson import ObjectId
from app.extensions import db

class BusRepository:
    """Repositorio para gestionar la persistencia de Buses"""
    
    def __init__(self):
        pass
    
    @property
    def collection(self):
        """Lazy loading de la colección"""
        return db.db.buses
    
    def _serialize(self, doc):
        """Convierte ObjectId a string para serialización"""
        if doc and '_id' in doc:
            doc['_id'] = str(doc['_id'])
        if doc and 'idRutaAsignada' in doc and isinstance(doc.get('idRutaAsignada'), ObjectId):
            doc['idRutaAsignada'] = str(doc['idRutaAsignada'])
        return doc
    
    def crear(self, bus_data):
        """Crea un nuevo bus"""
        result = self.collection.insert_one(bus_data)
        bus_data['_id'] = str(result.inserted_id)
        return bus_data
    
    def obtener_por_id(self, bus_id):
        """Obtiene un bus por su ID"""
        bus = self.collection.find_one({"_id": ObjectId(bus_id)})
        return self._serialize(bus) if bus else None
    
    def obtener_por_codigo(self, codigo_bus):
        """Obtiene un bus por su código único"""
        bus = self.collection.find_one({"codigoBus": codigo_bus})
        return self._serialize(bus) if bus else None
    
    def obtener_por_placa(self, placa):
        """Obtiene un bus por su placa"""
        bus = self.collection.find_one({"placa": placa})
        return self._serialize(bus) if bus else None
    
    def listar(self, filtros=None, limit=100, skip=0):
        """Lista buses con filtros opcionales"""
        query = filtros or {}
        buses = self.collection.find(query).skip(skip).limit(limit)
        return [self._serialize(bus) for bus in buses]
    
    def listar_por_estado(self, estado):
        """Lista buses por estado"""
        buses = self.collection.find({"estado": estado})
        return [self._serialize(bus) for bus in buses]
    
    def listar_por_ruta(self, id_ruta):
        """Lista buses asignados a una ruta específica"""
        buses = self.collection.find({"idRutaAsignada": id_ruta})
        return [self._serialize(bus) for bus in buses]
    
    def actualizar(self, bus_id, data):
        """Actualiza un bus existente"""
        self.collection.update_one(
            {"_id": ObjectId(bus_id)},
            {"$set": data}
        )
        return self.obtener_por_id(bus_id)
    
    def eliminar(self, bus_id):
        """Elimina un bus"""
        result = self.collection.delete_one({"_id": ObjectId(bus_id)})
        return result.deleted_count > 0
    
    def contar_por_estado(self):
        """Cuenta buses agrupados por estado"""
        pipeline = [
            {"$group": {
                "_id": "$estado",
                "cantidad": {"$sum": 1}
            }}
        ]
        return list(self.collection.aggregate(pipeline))
