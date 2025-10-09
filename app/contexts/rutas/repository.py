from bson import ObjectId
from app.extensions import db

class RutaRepository:
    def __init__(self):
        pass
    
    @property
    def collection(self):
        return db.db.rutas
    
    def _serialize(self, doc):
        if doc and '_id' in doc:
            doc['_id'] = str(doc['_id'])
        if doc and 'paradasOrdenadas' in doc:
            for parada in doc['paradasOrdenadas']:
                if 'idParada' in parada and isinstance(parada.get('idParada'), ObjectId):
                    parada['idParada'] = str(parada['idParada'])
        return doc
    
    def crear(self, ruta_data):
        result = self.collection.insert_one(ruta_data)
        ruta_data['_id'] = str(result.inserted_id)
        return ruta_data
    
    def obtener_por_id(self, ruta_id):
        ruta = self.collection.find_one({"_id": ObjectId(ruta_id)})
        return self._serialize(ruta) if ruta else None
    
    def obtener_por_codigo(self, codigo_ruta):
        ruta = self.collection.find_one({"codigoRuta": codigo_ruta})
        return self._serialize(ruta) if ruta else None
    
    def obtener_version_activa(self, codigo_ruta):
        ruta = self.collection.find_one({"codigoRuta": codigo_ruta, "estado": "activa", "validoHasta": None})
        return self._serialize(ruta) if ruta else None
    
    def listar(self, filtros=None, limit=100, skip=0):
        query = filtros or {}
        rutas = self.collection.find(query).skip(skip).limit(limit)
        return [self._serialize(ruta) for ruta in rutas]
    
    def listar_activas(self):
        rutas = self.collection.find({"estado": "activa", "validoHasta": None})
        return [self._serialize(ruta) for ruta in rutas]
    
    def actualizar(self, ruta_id, data):
        self.collection.update_one({"_id": ObjectId(ruta_id)}, {"$set": data})
        return self.obtener_por_id(ruta_id)
    
    def eliminar(self, ruta_id):
        result = self.collection.delete_one({"_id": ObjectId(ruta_id)})
        return result.deleted_count > 0
    
    def obtener_historial_versiones(self, codigo_ruta):
        rutas = self.collection.find({"codigoRuta": codigo_ruta}).sort("version", -1)
        return [self._serialize(ruta) for ruta in rutas]
