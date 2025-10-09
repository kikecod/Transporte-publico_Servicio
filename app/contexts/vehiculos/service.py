from .repository import VehiculoRepository

class VehiculoService:
    def __init__(self):
        self.repo = VehiculoRepository()
    def create_vehiculo(self, data):
        return self.repo.create(data)
    def get_vehiculo_live(self, vehiculo_id):
        return self.repo.get_live(vehiculo_id)
    def get_vehiculo_historico(self, vehiculo_id):
        return self.repo.get_historico(vehiculo_id)
    def update_vehiculo(self, vehiculo_id, data):
        return self.repo.update(vehiculo_id, data)
    def delete_vehiculo(self, vehiculo_id):
        return self.repo.delete(vehiculo_id)
