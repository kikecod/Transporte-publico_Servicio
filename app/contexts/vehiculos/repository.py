from app.extensions.db import db
from app.extensions.redis import redis_client
import json

class VehiculoRepository:
    @property
    def collection(self):
        return db.db.vehiculos
    
    @property
    def redis(self):
        return redis_client.get_client()
    
    def _serialize(self, doc):
        # Convierte ObjectId y otros tipos no serializables
        if not doc:
            return doc
        doc = dict(doc)
        if '_id' in doc:
            doc['_id'] = str(doc['_id'])
        return doc

    def get_all_live(self):
        """Obtiene todos los vehículos activos desde Redis"""
        try:
            keys = self.redis.keys("vehiculo:*")
            vehiculos = []
            for key in keys:
                data = self.redis.get(key)
                if data:
                    vehiculos.append(json.loads(data))
            return vehiculos
        except Exception as e:
            print(f"Error getting all live vehicles: {e}")
            return []

    def create(self, data):
        from pymongo.errors import DuplicateKeyError
        
        # Solo guardar en Redis para vehículos simulados, no en MongoDB
        vehiculo_id = data.get('_id')
        if vehiculo_id:
            self.redis.set(f"vehiculo:{vehiculo_id}", json.dumps(self._serialize(data)))
            return {"inserted_id": vehiculo_id}
        else:
            # Si no hay _id, crear en MongoDB y Redis
            try:
                result = self.collection.insert_one(data)
                data['_id'] = str(result.inserted_id)
                self.redis.set(f"vehiculo:{data['_id']}", json.dumps(self._serialize(data)))
                return result
            except DuplicateKeyError as e:
                # Si ya existe, buscar el documento y retornar su ID
                existing = self.collection.find_one({"placa": data.get("placa")})
                if existing:
                    data['_id'] = str(existing['_id'])
                    self.redis.set(f"vehiculo:{data['_id']}", json.dumps(self._serialize(data)))
                    return {"inserted_id": str(existing['_id'])}
                raise e
    
    def get_live(self, vehiculo_id):
        v = self.redis.get(f"vehiculo:{vehiculo_id}")
        return json.loads(v) if v else None
    
    def get_historico(self, vehiculo_id):
        doc = self.collection.find_one({'_id': vehiculo_id})
        return self._serialize(doc)
    
    def update(self, vehiculo_id, data):
        # Actualizar MongoDB si es necesario
        try:
            from bson import ObjectId
            if ObjectId.is_valid(vehiculo_id):
                self.collection.update_one({'_id': ObjectId(vehiculo_id)}, {'$set': data})
        except:
            pass  # Si no es un ObjectId válido, solo actualizar Redis
        
        # Actualizar Redis directamente con los nuevos datos
        data['_id'] = vehiculo_id  # Asegurar que el ID esté en los datos
        self.redis.set(f"vehiculo:{vehiculo_id}", json.dumps(self._serialize(data)))
        print(f"Redis updated for vehiculo:{vehiculo_id}")  # Debug
    
    def delete(self, vehiculo_id):
        self.collection.delete_one({'_id': vehiculo_id})
        self.redis.delete(f"vehiculo:{vehiculo_id}")
    
    def clear_simulation_data(self):
        """Limpia todos los datos de vehículos de Redis (para simulación)"""
        try:
            keys = self.redis.keys("vehiculo:*")
            if keys:
                self.redis.delete(*keys)
                print(f"Cleared {len(keys)} vehicles from Redis")
            return len(keys)
        except Exception as e:
            print(f"Error clearing simulation data: {e}")
            return 0
