from bson import ObjectId
from app.extensions import db

class ParadaRepository:
    """Repositorio para gestionar la persistencia de Paradas"""
    
    def __init__(self):
        pass
    
    @property
    def collection(self):
        """Lazy loading de la colección"""
        return db.db.paradas
    
    def _serialize(self, doc):
        """Convierte ObjectId a string para serialización"""
        if doc and '_id' in doc:
            doc['_id'] = str(doc['_id'])
        return doc
    
    def crear(self, parada_data):
        """Crea una nueva parada"""
        result = self.collection.insert_one(parada_data)
        parada_data['_id'] = str(result.inserted_id)
        return parada_data
    
    def obtener_por_id(self, parada_id):
        """Obtiene una parada por su ID"""
        parada = self.collection.find_one({"_id": ObjectId(parada_id)})
        return self._serialize(parada) if parada else None
    
    def obtener_por_codigo(self, codigo_parada):
        """Obtiene una parada por su código único"""
        parada = self.collection.find_one({"codigoParada": codigo_parada})
        return self._serialize(parada) if parada else None
    
    def listar(self, filtros=None, limit=100, skip=0):
        """Lista paradas con filtros opcionales"""
        query = filtros or {}
        paradas = self.collection.find(query).skip(skip).limit(limit)
        return [self._serialize(parada) for parada in paradas]
    
    def actualizar(self, parada_id, data):
        """Actualiza una parada existente"""
        self.collection.update_one(
            {"_id": ObjectId(parada_id)},
            {"$set": data}
        )
        return self.obtener_por_id(parada_id)
    
    def eliminar(self, parada_id):
        """Elimina una parada"""
        result = self.collection.delete_one({"_id": ObjectId(parada_id)})
        return result.deleted_count > 0
    
    def buscar_cercanas(self, longitud, latitud, radio_metros=500):
        """Busca paradas cercanas usando índice geoespacial"""
        paradas = self.collection.find({
            "ubicacion": {
                "$near": {
                    "$geometry": {
                        "type": "Point",
                        "coordinates": [longitud, latitud]
                    },
                    "$maxDistance": radio_metros
                }
            }
        }).limit(10)
        return [self._serialize(parada) for parada in paradas]
