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

    def create(self, data):
        result = self.collection.insert_one(data)
        data['_id'] = str(result.inserted_id)
        self.redis.set(f"vehiculo:{data['id']}", json.dumps(self._serialize(data)))
        return result
    def get_live(self, vehiculo_id):
        v = self.redis.get(f"vehiculo:{vehiculo_id}")
        return json.loads(v) if v else None
    def get_historico(self, vehiculo_id):
        doc = self.collection.find_one({'id': vehiculo_id})
        return self._serialize(doc)
    def update(self, vehiculo_id, data):
        self.collection.update_one({'id': vehiculo_id}, {'$set': data})
        doc = self.collection.find_one({'id': vehiculo_id})
        self.redis.set(f"vehiculo:{vehiculo_id}", json.dumps(self._serialize(doc)))
    def delete(self, vehiculo_id):
        self.collection.delete_one({'id': vehiculo_id})
        self.redis.delete(f"vehiculo:{vehiculo_id}")
