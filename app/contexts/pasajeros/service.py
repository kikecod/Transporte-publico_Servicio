from .repository import PasajeroRepository

class PasajeroService:
    def __init__(self):
        self.repo = PasajeroRepository()
    def create_pasajero(self, data):
        return self.repo.create(data)
    def get_pasajeros(self):
        return self.repo.get_all()
    def get_pasajero(self, _id):
        return self.repo.get_by_id(_id)
    def update_pasajero(self, _id, data):
        return self.repo.update(_id, data)
    def delete_pasajero(self, _id):
        return self.repo.delete(_id)
