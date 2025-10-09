from app.extensions.db import db

class MonitoreoRepository:
    @property
    def collection(self):
        return db.db.monitoreo
    
    def create(self, data):
        return self.collection.insert_one(data)
    def get_all(self):
        return list(self.collection.find())
    def get_by_id(self, _id):
        return self.collection.find_one({'_id': _id})
    def update(self, _id, data):
        return self.collection.update_one({'_id': _id}, {'$set': data})
    def delete(self, _id):
        return self.collection.delete_one({'_id': _id})
